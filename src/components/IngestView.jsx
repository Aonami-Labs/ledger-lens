import React, { useRef, useState } from 'react'
import { I } from '../icons.jsx'
import {
  parseCsv, parseXlsx, autoMap, extractPdfText, parseReceiptText,
  makeImageReceipt, detectKind,
} from '../import.js'
import { ColumnMapper } from './ColumnMapper.jsx'

let sid = 0

export function IngestView({ onIngest, onToast, hasKey }) {
  const [statements, setStatements] = useState([])
  const [receipts, setReceipts] = useState([])
  const [drag, setDrag] = useState(false)
  const [busy, setBusy] = useState(false)
  const fileRef = useRef(null)

  const addStatement = (fileName, headers, rows) => {
    if (!headers.length || !rows.length) { onToast({ kind: 'warn', msg: `${fileName}: no rows found.` }); return }
    setStatements((s) => [...s, { id: `s${++sid}`, fileName, headers, rows, mapping: autoMap(headers) }])
  }

  const readFile = async (file) => {
    if (!file) return
    const kind = detectKind(file.name)
    try {
      if (kind === 'csv') {
        const text = await file.text()
        const { headers, rows } = parseCsv(text)
        addStatement(file.name, headers, rows)
      } else if (kind === 'xlsx') {
        const buf = await file.arrayBuffer()
        const { headers, rows } = parseXlsx(buf)
        addStatement(file.name, headers, rows)
      } else if (kind === 'pdf') {
        const buf = await file.arrayBuffer()
        const text = await extractPdfText(buf)
        if (!text || text.length < 8) {
          onToast({ kind: 'warn', msg: `${file.name}: no text found in PDF. If it's a scan, upload it as an image for AI vision.` })
          return
        }
        const r = parseReceiptText(text, file.name)
        setReceipts((rs) => [...rs, { ...r, fileName: file.name }])
      } else if (kind === 'image') {
        const dataUrl = await new Promise((res, rej) => {
          const fr = new FileReader()
          fr.onload = () => res(String(fr.result))
          fr.onerror = rej
          fr.readAsDataURL(file)
        })
        const [, mime, base64] = /^data:([^;]+);base64,(.*)$/.exec(dataUrl) || []
        if (!base64) { onToast({ kind: 'error', msg: `${file.name}: could not read image.` }); return }
        const r = makeImageReceipt(base64, mime, file.name)
        setReceipts((rs) => [...rs, { ...r, fileName: file.name }])
      } else {
        onToast({ kind: 'warn', msg: `${file.name}: unsupported file type.` })
      }
    } catch (err) {
      onToast({ kind: 'error', msg: `Couldn’t read ${file.name} — ${err.message || 'unexpected error'}.` })
    }
  }

  const onDrop = async (e) => {
    e.preventDefault(); setDrag(false)
    for (const f of e.dataTransfer.files) await readFile(f)
  }
  const onPick = async (e) => {
    for (const f of e.target.files) await readFile(f)
    e.target.value = ''
  }

  const loadSample = async () => {
    setBusy(true)
    try {
      const csv = await (await fetch('/sample-statement.csv')).text()
      const { headers, rows } = parseCsv(csv)
      const stmt = { id: `s${++sid}`, fileName: 'sample-statement.csv', headers, rows, mapping: autoMap(headers) }
      const buf = await (await fetch('/sample-receipt.pdf')).arrayBuffer()
      const text = await extractPdfText(buf)
      const rec = { ...parseReceiptText(text, 'sample-receipt.pdf'), fileName: 'sample-receipt.pdf' }
      setStatements([stmt]); setReceipts([rec])
      onToast({ kind: 'info', msg: 'Sample loaded — 30-row statement + 1 receipt. Review the mapping, then categorize.' })
    } catch (err) {
      onToast({ kind: 'error', msg: `Couldn’t load the sample — ${err.message}.` })
    } finally { setBusy(false) }
  }

  const validMapping = (m) => m.date && m.description && (m.amountMode === 'split' ? (m.debit || m.credit) : m.amount)
  const allMapped = statements.every((s) => validMapping(s.mapping))
  const canGo = (statements.length || receipts.length) && allMapped

  const go = () => {
    if (!canGo) { onToast({ kind: 'warn', msg: 'Map Date, Description and an amount column for each statement first.' }); return }
    onIngest({ statements, receipts })
  }

  const removeStatement = (id) => setStatements((s) => s.filter((x) => x.id !== id))
  const removeReceipt = (id) => setReceipts((r) => r.filter((x) => x.id !== id))
  const clearAll = () => { setStatements([]); setReceipts([]) }

  return (
    <div className="ingest-wrap">
      <div className="ingest-card">
        <div className="card">
          <div className="ic-head">
            <span className="eyebrow">Ingest</span>
            <h1 className="h-page">Load your books</h1>
            <p className="muted" style={{ fontSize: 13.5 }}>
              Drop a bank statement (<span className="mono">CSV / XLSX</span>) and any receipts
              (<span className="mono">PDF / image</span>). Everything is parsed locally in your browser —
              nothing is uploaded.
            </p>
          </div>

          <div
            className={`dropzone ${drag ? 'drag' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
            onDragLeave={() => setDrag(false)}
            onDrop={onDrop}
          >
            <span className="dz-icon"><I.Upload size={22} /></span>
            <span className="dz-title">Drop statements &amp; receipts here</span>
            <span className="dz-sub">CSV · XLSX · PDF · PNG/JPG — or <span className="dz-link" onClick={() => fileRef.current?.click()}>browse your files</span></span>
            <input ref={fileRef} type="file" multiple accept=".csv,.tsv,.txt,.xlsx,.xls,.pdf,.png,.jpg,.jpeg,.webp" style={{ display: 'none' }} onChange={onPick} />
          </div>

          {receipts.length > 0 && (
            <div className="staged">
              {receipts.map((r) => (
                <div className="staged-row" key={r.id}>
                  <span className="sr-icon"><I.Receipt size={16} /></span>
                  <div className="sr-body">
                    <div className="sr-name">{r.fileName}</div>
                    <div className="sr-meta">
                      {r.source === 'image'
                        ? (hasKey ? 'image · will be read by AI vision' : 'image · needs an AI key to read')
                        : `${r.merchant || 'receipt'} · total ${Math.abs(r.amount).toLocaleString()}${r.date ? ` · ${r.date}` : ''}`}
                    </div>
                  </div>
                  <button className="sr-x" onClick={() => removeReceipt(r.id)} aria-label="Remove"><I.X size={15} /></button>
                </div>
              ))}
            </div>
          )}

          <div className="ingest-actions">
            <button className="btn btn-blue" disabled={!canGo} onClick={go}>Categorize <I.ArrowRight size={15} /></button>
            <button className="btn btn-outline" disabled={busy} onClick={loadSample}><I.Doc size={15} /> Load sample</button>
            {(statements.length || receipts.length) ? <button className="btn btn-ghost" onClick={clearAll}>Clear</button> : null}
          </div>
          <div className="ingest-hint">
            The rules engine runs offline and categorises known merchants for free. The AI only fills the
            ambiguous remainder, and only when you ask it to.
          </div>
        </div>

        {statements.map((s) => (
          <div key={s.id} style={{ position: 'relative' }}>
            <ColumnMapper statement={s} onChange={(mapping) => setStatements((arr) => arr.map((x) => x.id === s.id ? { ...x, mapping } : x))} />
            <button className="btn btn-ghost btn-sm" style={{ position: 'absolute', top: 24, right: 90 }} onClick={() => removeStatement(s.id)}>Remove</button>
          </div>
        ))}
      </div>
    </div>
  )
}
