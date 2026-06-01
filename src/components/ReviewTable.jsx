import React, { useMemo, useState } from 'react'
import { I } from '../icons.jsx'
import { CATEGORIES, CATEGORY_SHORT, UNCATEGORIZED, needsReview } from '../categorize.js'
import { fmtMoney, fmtDate } from '../format.js'

const PAGE = 25
const METHODS = [
  { id: 'rule', label: 'Rule' },
  { id: 'ai', label: 'AI' },
  { id: 'manual', label: 'Manual' },
  { id: 'none', label: 'Uncategorized' },
]

function MethodBadge({ method }) {
  const map = { rule: 'method-rule', ai: 'method-ai', manual: 'method-manual', none: 'method-none' }
  const label = method === 'none' ? 'none' : method
  return <span className={`method-badge ${map[method] || 'method-manual'}`}>{label}</span>
}

function confColor(c) {
  if (c >= 0.85) return 'var(--success)'
  if (c >= 0.7) return 'var(--warning)'
  return 'var(--error)'
}

export function ReviewTable({ rows, cur, onSetCategory, onBulkSet, onRunAI, aiBusy, hasKey, onNeedKey }) {
  const [catFilter, setCatFilter] = useState('all')
  const [methodFilter, setMethodFilter] = useState('all')
  const [reviewOnly, setReviewOnly] = useState(false)
  const [q, setQ] = useState('')
  const [page, setPage] = useState(0)
  const [sel, setSel] = useState(() => new Set())
  const [bulkCat, setBulkCat] = useState(CATEGORIES[0])

  const counts = useMemo(() => {
    const c = { all: rows.length, review: 0, byCat: {}, byMethod: {} }
    for (const r of rows) {
      c.byCat[r.category] = (c.byCat[r.category] || 0) + 1
      c.byMethod[r.method] = (c.byMethod[r.method] || 0) + 1
      if (needsReview(r)) c.review++
    }
    return c
  }, [rows])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return rows.filter((r) => {
      if (reviewOnly && !needsReview(r)) return false
      if (catFilter !== 'all' && r.category !== catFilter) return false
      if (methodFilter !== 'all' && r.method !== methodFilter) return false
      if (needle && !(`${r.merchant} ${r.description} ${r.raw}`.toLowerCase().includes(needle))) return false
      return true
    })
  }, [rows, catFilter, methodFilter, reviewOnly, q])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE))
  const safePage = Math.min(page, pageCount - 1)
  const view = filtered.slice(safePage * PAGE, safePage * PAGE + PAGE)

  const resetPage = () => setPage(0)
  const visibleIds = view.map((r) => r.id)
  const allVisSel = visibleIds.length > 0 && visibleIds.every((id) => sel.has(id))

  const toggle = (id) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const toggleAllVisible = () => setSel((s) => {
    const n = new Set(s)
    if (allVisSel) visibleIds.forEach((id) => n.delete(id))
    else visibleIds.forEach((id) => n.add(id))
    return n
  })
  const clearSel = () => setSel(new Set())
  const applyBulk = () => { onBulkSet([...sel], bulkCat); clearSel() }

  return (
    <>
      <div className="review-toolbar">
        <div className="search-box">
          <I.Filter size={15} />
          <input placeholder="Search merchant or description…" value={q} onChange={(e) => { setQ(e.target.value); resetPage() }} />
        </div>
        <div className="filter-row">
          <button className={`chip-btn review ${reviewOnly ? 'active' : ''}`} onClick={() => { setReviewOnly((v) => !v); resetPage() }}>
            <I.AlertTriangle size={13} /> Needs review <span className="cnt">{counts.review}</span>
          </button>
          {hasKey ? (
            <button className="btn btn-blue btn-sm" disabled={aiBusy || counts.byMethod.none < 1} onClick={onRunAI}>
              <I.Sparkles size={14} /> {aiBusy ? 'Categorizing…' : `Categorize ${counts.byMethod.none || 0} with AI`}
            </button>
          ) : (
            <button className="btn btn-outline btn-sm" onClick={onNeedKey} title="Connect an Anthropic key to categorize the remainder">
              <I.Sparkles size={14} /> AI remainder
            </button>
          )}
        </div>
      </div>

      <div className="filter-row" style={{ marginBottom: 12 }}>
        <span className="filter-label">Method</span>
        <button className={`chip-btn ${methodFilter === 'all' ? 'active' : ''}`} onClick={() => { setMethodFilter('all'); resetPage() }}>All <span className="cnt">{counts.all}</span></button>
        {METHODS.map((m) => (
          <button key={m.id} className={`chip-btn ${methodFilter === m.id ? 'active' : ''}`} onClick={() => { setMethodFilter(m.id); resetPage() }}>
            {m.label} <span className="cnt">{counts.byMethod[m.id] || 0}</span>
          </button>
        ))}
      </div>

      <div className="filter-row" style={{ marginBottom: 16 }}>
        <span className="filter-label">Category</span>
        <button className={`chip-btn ${catFilter === 'all' ? 'active' : ''}`} onClick={() => { setCatFilter('all'); resetPage() }}>All</button>
        {[...CATEGORIES, UNCATEGORIZED].filter((c) => counts.byCat[c]).map((c) => (
          <button key={c} className={`chip-btn ${catFilter === c ? 'active' : ''}`} onClick={() => { setCatFilter(c); resetPage() }}>
            {CATEGORY_SHORT[c] || c} <span className="cnt">{counts.byCat[c]}</span>
          </button>
        ))}
      </div>

      {sel.size > 0 && (
        <div className="bulk-bar">
          <span className="bb-count">{sel.size} selected</span>
          <span className="bb-spacer" />
          <select value={bulkCat} onChange={(e) => setBulkCat(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button className="btn btn-white btn-sm" onClick={applyBulk}><I.Tag size={14} /> Set category</button>
          <button className="btn btn-ghost btn-sm" onClick={clearSel}>Clear</button>
        </div>
      )}

      <div className="card card-flat">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th className="ck-col"><input type="checkbox" className="ck" checked={allVisSel} onChange={toggleAllVisible} aria-label="Select page" /></th>
                <th>Date</th>
                <th>Description</th>
                <th className="right">Amount</th>
                <th>Category</th>
                <th>Method</th>
                <th>Basis</th>
              </tr>
            </thead>
            <tbody>
              {view.map((r) => {
                const credit = r.amount >= 0
                const review = needsReview(r)
                return (
                  <tr key={r.id} className={sel.has(r.id) ? 'row-sel' : ''}>
                    <td className="ck-col"><input type="checkbox" className="ck" checked={sel.has(r.id)} onChange={() => toggle(r.id)} aria-label="Select row" /></td>
                    <td className="num-col">{fmtDate(r.date)}</td>
                    <td className="desc-cell">
                      <div className="desc-merchant">{r.merchant || r.description || '—'}{r.receipt && <span className="chip chip-blue" style={{ marginLeft: 8 }} title={`Receipt: ${r.receipt.merchant} · ${r.receipt.total}`}><I.Receipt size={11} /> receipt</span>}</div>
                      {r.description && r.description !== r.merchant && <div className="desc-raw">{r.description}</div>}
                    </td>
                    <td className={`num-col right ${credit ? 'amt-credit' : 'amt-debit'}`}>{fmtMoney(r.amount, cur)}</td>
                    <td>
                      <select
                        className={`cat-select ${r.category === UNCATEGORIZED ? 'uncat' : ''}`}
                        value={r.category}
                        onChange={(e) => onSetCategory(r.id, e.target.value)}
                      >
                        {r.category === UNCATEGORIZED && <option value={UNCATEGORIZED}>— pick —</option>}
                        {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      {r.method === 'ai' && <span className="conf-dot" style={{ background: confColor(r.confidence) }} title={`AI confidence ${(r.confidence * 100).toFixed(0)}%`} />}
                    </td>
                    <td><MethodBadge method={r.method} /></td>
                    <td className="reason-cell" title={r.basis ? `${r.reason} · ${r.basis}` : r.reason}>
                      {review && <I.AlertTriangle size={12} style={{ color: 'var(--warning)', verticalAlign: '-1px', marginRight: 4 }} />}
                      {r.reason}
                    </td>
                  </tr>
                )
              })}
              {view.length === 0 && (
                <tr><td colSpan={7}><div className="empty" style={{ padding: '48px 16px' }}><span className="empty-icon"><I.Filter size={22} /></span><h3>No matching rows</h3><p>Adjust the filters or clear the search to see more transactions.</p></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
        {filtered.length > PAGE && (
          <div className="pager">
            <span className="p-info">Showing {safePage * PAGE + 1}–{Math.min((safePage + 1) * PAGE, filtered.length)} of {filtered.length}</span>
            <div className="p-ctrls">
              <button className="btn btn-outline btn-sm" disabled={safePage === 0} onClick={() => setPage(safePage - 1)}><I.ChevronLeft size={14} /> Prev</button>
              <span className="mono" style={{ fontSize: 12 }}>{safePage + 1} / {pageCount}</span>
              <button className="btn btn-outline btn-sm" disabled={safePage >= pageCount - 1} onClick={() => setPage(safePage + 1)}>Next <I.ChevronRight size={14} /></button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
