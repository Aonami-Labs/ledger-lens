// ---------------------------------------------------------------------------
// App.jsx — the orchestrator. Holds the books in memory and wires the three
// screens together (Ingest -> Review -> Dashboard) with no router and no
// backend. Everything is local; the only thing that ever leaves the browser is
// an explicit, opt-in call to the Anthropic API for the AI remainder.
//
// State of record:
//   baseTxns  — the reconciled, deduped transactions (rules not yet applied)
//   overrides — remembered manual corrections, keyed by normalised merchant
//   aiResults — id -> { category, confidence, reason } from the AI remainder
//   rows      — derived: categorizeAll(baseTxns, overrides) + aiResults layered on
// ---------------------------------------------------------------------------
import React, { useMemo, useRef, useState } from 'react'
import { I } from './icons.jsx'
import {
  buildTxns, dedupe, reconcileReceipts,
} from './import.js'
import {
  categorizeAll, methodBreakdown, normKey, UNCATEGORIZED,
} from './categorize.js'
import { categorizeWithAI, readReceiptImage, DEFAULT_PROVIDER, defaultModelFor, providerOf } from './ai.js'
import {
  exportLedger, exportSummary, exportRules, parseRulesJson,
} from './exports.js'
import { IngestView } from './components/IngestView.jsx'
import { ReviewTable } from './components/ReviewTable.jsx'
import { Dashboard } from './components/Dashboard.jsx'
import { ByokModal } from './components/ByokModal.jsx'
import { ToastStack } from './components/Toast.jsx'

const LS_KEY = 'll_ai_key'
const LS_MODEL = 'll_ai_model'
const LS_PROVIDER = 'll_ai_provider'

let _tid = 0

export default function App() {
  const [view, setView] = useState('ingest')
  const [baseTxns, setBaseTxns] = useState([])
  const [overrides, setOverrides] = useState({})
  const [aiResults, setAiResults] = useState({})
  const [cur, setCur] = useState('INR')
  const [aiBusy, setAiBusy] = useState(false)
  const [toasts, setToasts] = useState([])
  const [byokOpen, setByokOpen] = useState(false)
  const rulesFileRef = useRef(null)

  // BYOK key — memory by default; opt-in localStorage with a plaintext warning.
  const [provider, setProvider] = useState(() => localStorage.getItem(LS_PROVIDER) || DEFAULT_PROVIDER)
  const [apiKey, setApiKey] = useState(() => localStorage.getItem(LS_KEY) || '')
  const [model, setModel] = useState(() => localStorage.getItem(LS_MODEL) || defaultModelFor(localStorage.getItem(LS_PROVIDER) || DEFAULT_PROVIDER))
  const [remember, setRemember] = useState(() => !!localStorage.getItem(LS_KEY))
  const hasKey = !!apiKey

  const pushToast = (t) => {
    const id = `toast${++_tid}`
    setToasts((ts) => [...ts, { ...t, id }])
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 4200)
  }

  // Derived rows: rules + overrides, then the AI remainder layered onto the
  // rows the deterministic layer left as 'none'.
  const rows = useMemo(() => {
    const base = categorizeAll(baseTxns, { overrides })
    return base.map((r) => {
      if (r.method === 'none' && aiResults[r.id]) {
        const ai = aiResults[r.id]
        if (ai.category && ai.category !== UNCATEGORIZED) {
          return { ...r, category: ai.category, method: 'ai', confidence: ai.confidence, reason: ai.reason, basis: 'ai-remainder' }
        }
      }
      return r
    })
  }, [baseTxns, overrides, aiResults])

  // ---- Ingest pipeline ----------------------------------------------------
  const handleIngest = async ({ statements, receipts }) => {
    try {
      let txns = []
      for (const s of statements) txns = txns.concat(buildTxns(s.rows, s.mapping, 'csv'))
      txns = dedupe(txns)

      // Resolve receipts. PDF receipts arrive already parsed; image receipts
      // need a vision read (only possible with a key).
      const resolved = []
      let visionRead = 0, visionSkipped = 0
      for (const r of receipts) {
        if (r.source === 'image' && r.image) {
          if (apiKey) {
            try {
              const v = await readReceiptImage({ image: r.image, provider, apiKey, model })
              resolved.push({
                ...r,
                merchant: v.merchant || r.merchant,
                date: v.date || r.date,
                amount: v.total != null ? -Math.abs(v.total) : r.amount,
              })
              visionRead++
            } catch (err) {
              pushToast({ kind: 'error', msg: `Couldn't read ${r.fileName} — ${err.message}` })
              resolved.push(r)
            }
          } else {
            visionSkipped++
          }
        } else {
          resolved.push(r)
        }
      }

      const { txns: merged, matched } = reconcileReceipts(txns, resolved)
      setBaseTxns(merged)
      setAiResults({})
      setView('review')

      const b = methodBreakdown(categorizeAll(merged, { overrides }))
      const bits = [`${b.rule} by rules`]
      if (matched) bits.push(`${matched} receipt${matched > 1 ? 's' : ''} matched`)
      if (b.none) bits.push(`${b.none} need AI or manual`)
      pushToast({ kind: 'success', msg: `Categorised ${merged.length} transactions — ${bits.join(' · ')}.` })
      if (visionSkipped) pushToast({ kind: 'warn', msg: `${visionSkipped} image receipt${visionSkipped > 1 ? 's' : ''} couldn't be read — connect an AI key to use vision.` })
    } catch (err) {
      pushToast({ kind: 'error', msg: `Ingest failed — ${err.message}` })
    }
  }

  // ---- Manual corrections (remembered as overrides) -----------------------
  const setCategory = (id, category) => {
    const row = baseTxns.find((t) => t.id === id)
    if (!row) return
    const key = normKey(row.merchant || row.description)
    if (!key) return
    setOverrides((o) => ({ ...o, [key]: category }))
  }

  const bulkSet = (ids, category) => {
    const keys = ids
      .map((id) => baseTxns.find((t) => t.id === id))
      .filter(Boolean)
      .map((t) => normKey(t.merchant || t.description))
      .filter(Boolean)
    if (!keys.length) return
    setOverrides((o) => {
      const n = { ...o }
      for (const k of keys) n[k] = category
      return n
    })
    pushToast({ kind: 'success', msg: `Set ${keys.length} merchant${keys.length > 1 ? 's' : ''} to ${category}. Corrections remembered.` })
  }

  // ---- AI remainder -------------------------------------------------------
  const runAI = async () => {
    if (!apiKey) { setByokOpen(true); return }
    const pending = rows.filter((r) => r.method === 'none')
    if (!pending.length) { pushToast({ kind: 'info', msg: 'Nothing left for AI — every row is categorised.' }); return }
    setAiBusy(true)
    try {
      const res = await categorizeWithAI({
        rows: pending,
        provider,
        apiKey,
        model,
        onProgress: (done, total) => { if (done < total) pushToast({ kind: 'info', msg: `AI categorising… ${done}/${total}` }) },
      })
      setAiResults((prev) => ({ ...prev, ...res }))
      const placed = Object.values(res).filter((r) => r.category && r.category !== UNCATEGORIZED).length
      const lowConf = Object.values(res).filter((r) => r.category !== UNCATEGORIZED && (r.confidence ?? 0) < 0.7).length
      pushToast({ kind: 'success', msg: `AI placed ${placed} of ${pending.length} rows${lowConf ? ` · ${lowConf} flagged for review` : ''}.` })
    } catch (err) {
      pushToast({ kind: 'error', msg: err.message })
    } finally {
      setAiBusy(false)
    }
  }

  // ---- BYOK key ----------------------------------------------------------
  const saveKey = ({ provider: p, apiKey: k, model: m, remember: rem }) => {
    setProvider(p); setApiKey(k); setModel(m); setRemember(rem)
    if (rem) {
      localStorage.setItem(LS_KEY, k); localStorage.setItem(LS_MODEL, m); localStorage.setItem(LS_PROVIDER, p)
    } else {
      localStorage.removeItem(LS_KEY); localStorage.removeItem(LS_MODEL); localStorage.removeItem(LS_PROVIDER)
    }
    setByokOpen(false)
    pushToast({ kind: 'success', msg: `${providerOf(p).label} key connected. AI remainder is ready.` })
  }
  const clearKey = () => {
    setApiKey(''); setRemember(false)
    localStorage.removeItem(LS_KEY); localStorage.removeItem(LS_MODEL); localStorage.removeItem(LS_PROVIDER)
    setByokOpen(false)
    pushToast({ kind: 'info', msg: 'Key forgotten. Rules and manual categorisation still work.' })
  }

  // ---- rules.json import --------------------------------------------------
  const importRules = async (file) => {
    if (!file) return
    try {
      const text = await file.text()
      const imported = parseRulesJson(text)
      const count = Object.keys(imported).length
      setOverrides((o) => ({ ...o, ...imported }))
      pushToast({ kind: 'success', msg: `Imported ${count} remembered correction${count === 1 ? '' : 's'}.` })
    } catch (err) {
      pushToast({ kind: 'error', msg: `Couldn't read rules.json — ${err.message}` })
    }
  }

  const hasData = baseTxns.length > 0
  const reviewCount = useMemo(() => rows.filter((r) => r.method === 'none' || (r.method === 'ai' && (r.confidence ?? 0) < 0.7)).length, [rows])
  const title = view === 'ingest' ? 'Load your books' : view === 'review' ? 'Review & categorise' : 'Spend dashboard'

  const navItem = (id, Icon, label, cnt, disabled) => (
    <button
      className={`nav-item ${view === id ? 'active' : ''}`}
      disabled={disabled}
      onClick={() => setView(id)}
    >
      <Icon size={17} /> <span>{label}</span>
      {cnt ? <span className="nav-cnt">{cnt}</span> : null}
    </button>
  )

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <span className="brand-mark"><I.Ledger size={20} /></span>
          <div className="brand-text">
            <span className="brand-name">Ledger Lens</span>
            <span className="brand-sub">by Aonami Labs</span>
          </div>
        </div>

        <nav className="nav">
          {navItem('ingest', I.Upload, 'Ingest', 0, false)}
          {navItem('review', I.Layers, 'Review', hasData ? rows.length : 0, !hasData)}
          {navItem('dashboard', I.Gauge, 'Dashboard', 0, !hasData)}
        </nav>

        <div className="side-principle">
          <div className="sp-title"><I.Shield size={14} /> Rules first, AI for the rest</div>
          <p className="sp-body">Known merchants are categorised offline, for free. The AI only fills the ambiguous remainder — and only when you ask.</p>
        </div>

        <div className="side-foot">
          <button className="btn btn-outline btn-sm" style={{ width: '100%' }} onClick={() => setByokOpen(true)}>
            <I.Key size={14} /> {hasKey ? `${providerOf(provider).label} connected` : 'Connect AI key'}
          </button>
        </div>
      </aside>

      <div>
        <header className="topbar">
          <div className="topbar-title">
            <span className="t-eyebrow">Ledger Lens</span>
            <span className="t-main">{title}</span>
          </div>
          <div className="topbar-actions">
            <div className="cur-switch" role="group" aria-label="Currency">
              <button className={cur === 'INR' ? 'active' : ''} onClick={() => setCur('INR')}>₹</button>
              <button className={cur === 'USD' ? 'active' : ''} onClick={() => setCur('USD')}>$</button>
            </div>
            {view === 'dashboard' && (
              <>
                <button className="btn btn-outline btn-sm" onClick={() => exportSummary(rows)}><I.Download size={14} /> Summary</button>
                <button className="btn btn-blue btn-sm" onClick={() => exportLedger(rows)}><I.Download size={14} /> Ledger CSV</button>
              </>
            )}
          </div>
        </header>

        <main className="content">
          {view === 'ingest' && (
            <IngestView onIngest={handleIngest} onToast={pushToast} hasKey={hasKey} />
          )}

          {view === 'review' && (
            <>
              <div className="dash-header">
                <div className="dash-id">
                  <span className="di-name">Review &amp; categorise</span>
                  <span className="di-meta">{rows.length} transactions · {reviewCount} need review · every row shows why</span>
                </div>
                <div className="review-actions">
                  <input ref={rulesFileRef} type="file" accept=".json,application/json" style={{ display: 'none' }} onChange={(e) => { importRules(e.target.files[0]); e.target.value = '' }} />
                  <button className="btn btn-outline btn-sm" onClick={() => rulesFileRef.current?.click()} title="Import remembered corrections"><I.Upload size={14} /> Import rules</button>
                  <button className="btn btn-outline btn-sm" disabled={!Object.keys(overrides).length} onClick={() => exportRules(overrides)} title="Save remembered corrections as rules.json"><I.Download size={14} /> rules.json</button>
                  <button className="btn btn-blue btn-sm" onClick={() => setView('dashboard')}>Dashboard <I.ArrowRight size={14} /></button>
                </div>
              </div>
              <ReviewTable
                rows={rows}
                cur={cur}
                onSetCategory={setCategory}
                onBulkSet={bulkSet}
                onRunAI={runAI}
                aiBusy={aiBusy}
                hasKey={hasKey}
                onNeedKey={() => setByokOpen(true)}
              />
            </>
          )}

          {view === 'dashboard' && (
            <>
              <Dashboard rows={rows} cur={cur} />
              <p className="disclaimer">For review before filing — not accounting advice.</p>
            </>
          )}
        </main>
      </div>

      <ByokModal
        open={byokOpen}
        provider={provider}
        apiKey={apiKey}
        model={model}
        remember={remember}
        onSave={saveKey}
        onClear={clearKey}
        onClose={() => setByokOpen(false)}
      />
      <ToastStack toasts={toasts} />
    </div>
  )
}
