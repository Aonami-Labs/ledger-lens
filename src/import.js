// ---------------------------------------------------------------------------
// import.js — turn raw files into a clean, deduped list of internal Txns.
//
//   CSV / XLSX  -> parse -> auto-map columns (user-correctable) -> normalise
//   PDF receipt -> extract text via pdf.js -> heuristic field extraction
//   image       -> hold as base64 for the BYOK vision call (ai.js)
//
// Internal shape:
//   Txn { id, date:'YYYY-MM-DD'|null, description, merchant, amount(signed),
//         raw, source, kind:'txn'|'receipt' }
//   Negative amount = money out (an expense). Positive = money in.
//
// Everything here runs locally in the browser. Nothing is uploaded.
// ---------------------------------------------------------------------------
import Papa from 'papaparse'
import * as XLSX from 'xlsx'
import * as pdfjsLib from 'pdfjs-dist'
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl

let _id = 0
const nextId = () => `t${++_id}`

// ---- Tabular parsing (CSV / XLSX) ----------------------------------------
// Returns { headers:[], rows:[{}] } — rows keyed by header. Mapping happens next.
export function parseCsv(text) {
  const out = Papa.parse(text, { header: true, skipEmptyLines: 'greedy', dynamicTyping: false })
  const headers = out.meta.fields || []
  const rows = (out.data || []).filter((r) => Object.values(r).some((v) => String(v ?? '').trim() !== ''))
  return { headers, rows }
}

export function parseXlsx(arrayBuffer) {
  const wb = XLSX.read(arrayBuffer, { type: 'array' })
  const sheet = wb.Sheets[wb.SheetNames[0]]
  const json = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' })
  // Find the header row: first row with >= 2 non-empty cells.
  let hi = json.findIndex((r) => r.filter((c) => String(c).trim() !== '').length >= 2)
  if (hi < 0) hi = 0
  const headers = json[hi].map((h, i) => String(h).trim() || `Column ${i + 1}`)
  const rows = json.slice(hi + 1)
    .filter((r) => r.some((c) => String(c ?? '').trim() !== ''))
    .map((r) => {
      const o = {}
      headers.forEach((h, i) => { o[h] = r[i] ?? '' })
      return o
    })
  return { headers, rows }
}

// ---- Column auto-mapping --------------------------------------------------
const FIELD_HINTS = {
  date: ['date', 'txn date', 'transaction date', 'value date', 'posted', 'posting date', 'booking date'],
  description: ['description', 'narration', 'particulars', 'details', 'memo', 'remarks', 'transaction details', 'name', 'payee', 'merchant'],
  amount: ['amount', 'value', 'transaction amount', 'amt'],
  debit: ['debit', 'withdrawal', 'withdrawal amt', 'paid out', 'money out', 'dr', 'outflow'],
  credit: ['credit', 'deposit', 'paid in', 'money in', 'cr', 'inflow'],
}

function scoreHeader(header, hints) {
  const h = header.toLowerCase().trim()
  if (hints.includes(h)) return 3
  if (hints.some((x) => h === x)) return 3
  if (hints.some((x) => h.includes(x))) return 2
  if (hints.some((x) => x.includes(h) && h.length > 2)) return 1
  return 0
}

// Guess a mapping. amountMode is 'single' (one signed/amount column) or
// 'split' (separate debit + credit columns). Returns a mapping the UI can edit.
export function autoMap(headers) {
  const pick = (key) => {
    let best = null, bestScore = 0
    for (const h of headers) {
      const s = scoreHeader(h, FIELD_HINTS[key])
      if (s > bestScore) { bestScore = s; best = h }
    }
    return best
  }
  const debit = pick('debit')
  const credit = pick('credit')
  const amount = pick('amount')
  const amountMode = debit && credit ? 'split' : 'single'
  return {
    date: pick('date') || '',
    description: pick('description') || '',
    amountMode,
    amount: amount || '',
    debit: debit || '',
    credit: credit || '',
    // when a single amount column holds positive numbers for spend, flip it
    expensesPositive: false,
  }
}

// ---- Value normalisation --------------------------------------------------
function parseAmount(v) {
  if (v === null || v === undefined) return null
  let s = String(v).trim()
  if (!s) return null
  const neg = /^\(.*\)$/.test(s) || /-\s*$/.test(s) || /^-/.test(s) || /\bdr\b/i.test(s)
  s = s.replace(/[()]/g, '').replace(/[^0-9.\-]/g, '')
  if (s === '' || s === '-' || s === '.') return null
  let n = parseFloat(s)
  if (Number.isNaN(n)) return null
  n = Math.abs(n)
  return neg ? -n : n
}

// Parse many date shapes into 'YYYY-MM-DD'. Returns null if unparseable.
export function parseDate(v) {
  if (v === null || v === undefined) return null
  const s = String(v).trim()
  if (!s) return null
  // Excel serial date
  if (/^\d{5}$/.test(s)) {
    const d = XLSX.SSF ? null : null
    const epoch = new Date(Date.UTC(1899, 11, 30))
    const dt = new Date(epoch.getTime() + Number(s) * 86400000)
    if (!Number.isNaN(dt.getTime())) return dt.toISOString().slice(0, 10)
  }
  // ISO
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s)
  if (m) return `${m[1]}-${m[2]}-${m[3]}`
  const MONTHS = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' }
  // DD MMM YYYY  or  DD-MMM-YY
  m = /^(\d{1,2})[\s\-/]+([A-Za-z]{3,})[\s\-/]+(\d{2,4})/.exec(s)
  if (m) {
    const mm = MONTHS[m[2].slice(0, 3).toLowerCase()]
    if (mm) return `${full(m[3])}-${mm}-${pad(m[1])}`
  }
  // DD/MM/YYYY or MM/DD/YYYY (assume DD/MM unless first > 12)
  m = /^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})/.exec(s)
  if (m) {
    let a = +m[1], b = +m[2]
    let day = a, mon = b
    if (a > 12 && b <= 12) { day = a; mon = b }
    else if (b > 12 && a <= 12) { day = b; mon = a }
    return `${full(m[3])}-${pad(mon)}-${pad(day)}`
  }
  const dt = new Date(s)
  if (!Number.isNaN(dt.getTime())) return dt.toISOString().slice(0, 10)
  return null
}
const pad = (n) => String(n).padStart(2, '0')
const full = (y) => (String(y).length === 2 ? `20${y}` : String(y))

// Pull a likely merchant out of a messy bank narration.
export function deriveMerchant(desc) {
  if (!desc) return ''
  let s = String(desc).trim()
  // strip common bank prefixes / refs
  s = s.replace(/^(upi|imps|neft|rtgs|ach|pos|vps|ecom|card)[\s/:-]+/i, '')
  s = s.replace(/\b\d{6,}\b/g, ' ')          // long ref numbers
  s = s.replace(/\b(ref|txn|id|no)[\s:#]*\w+/gi, ' ')
  s = s.replace(/[*]+/g, ' ').replace(/\s{2,}/g, ' ').trim()
  // take the first meaningful chunk
  const first = s.split(/[/|]/)[0].trim()
  return (first || s).slice(0, 48)
}

// ---- Build Txns from mapped rows -----------------------------------------
export function buildTxns(rows, mapping, source = 'csv') {
  const out = []
  for (const row of rows) {
    const rawDesc = String(row[mapping.description] ?? '').trim()
    let amount = null
    if (mapping.amountMode === 'split') {
      const dr = parseAmount(row[mapping.debit])
      const cr = parseAmount(row[mapping.credit])
      const drAbs = dr === null ? 0 : Math.abs(dr)
      const crAbs = cr === null ? 0 : Math.abs(cr)
      if (drAbs === 0 && crAbs === 0 && dr === null && cr === null) amount = null
      else amount = crAbs - drAbs // credit positive, debit negative
    } else {
      amount = parseAmount(row[mapping.amount])
      if (amount !== null && mapping.expensesPositive) amount = -amount
    }
    if (amount === null && !rawDesc) continue
    const raw = Object.values(row).map((v) => String(v ?? '').trim()).filter(Boolean).join(' · ')
    out.push({
      id: nextId(),
      date: parseDate(row[mapping.date]),
      description: rawDesc,
      merchant: deriveMerchant(rawDesc),
      amount: amount ?? 0,
      raw,
      source,
      kind: 'txn',
    })
  }
  return out
}

// ---- PDF + image receipts -------------------------------------------------
export async function extractPdfText(arrayBuffer) {
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  let text = ''
  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p)
    const content = await page.getTextContent()
    text += content.items.map((i) => i.str).join(' ') + '\n'
  }
  return text.trim()
}

// Heuristic extraction from receipt text (no AI). Best-effort; the AI vision
// path is more reliable and is offered for image receipts.
export function parseReceiptText(text, fileName = 'receipt') {
  const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean)
  // pdf.js often returns a whole single-page receipt as one line, so don't rely
  // on line structure — work over the flattened text too.
  const flat = text.replace(/\s+/g, ' ').trim()

  let merchant = lines.length > 1 ? lines[0] : (flat.split(/[,•·|]| {2,}/)[0] || fileName)
  merchant = merchant.replace(/,?\s*(inc|llc|ltd|llp|pvt|p\.?ltd|co)\.?$/i, '').slice(0, 48).trim() || fileName

  // Date: scan for date-like tokens anywhere in the text, parse the first valid one.
  let date = null
  const dateTokens = flat.match(/\d{4}-\d{2}-\d{2}|\d{1,2}[/\-.][A-Za-z0-9]{2,}[/\-.]\d{2,4}|\d{1,2}\s+[A-Za-z]{3,}\s+\d{2,4}/g) || []
  for (const tok of dateTokens) { const d = parseDate(tok); if (d) { date = d; break } }

  // Total: prefer the number after "total" (not "subtotal"); else largest decimal.
  let total = null
  const tot = flat.match(/(?<!sub)(?:grand\s+)?total[^0-9]{0,12}([0-9][0-9,]*\.?[0-9]{0,2})/i)
  if (tot) total = parseFloat(tot[1].replace(/,/g, ''))
  if (total === null || Number.isNaN(total)) {
    const all = flat.match(/[0-9][0-9,]*\.[0-9]{2}/g) || []
    total = all.length ? Math.max(...all.map((x) => parseFloat(x.replace(/,/g, '')))) : null
  }
  return {
    id: nextId(),
    date,
    description: merchant,
    merchant,
    amount: total === null ? 0 : -Math.abs(total),
    raw: text.slice(0, 240).replace(/\s+/g, ' '),
    source: 'pdf',
    kind: 'receipt',
  }
}

export function makeImageReceipt(base64, mime, fileName) {
  return {
    id: nextId(),
    date: null,
    description: fileName.replace(/\.[^.]+$/, ''),
    merchant: '',
    amount: 0,
    raw: `image receipt · ${fileName}`,
    source: 'image',
    kind: 'receipt',
    image: { base64, mime }, // consumed by the BYOK vision call
  }
}

// ---- Dedupe + receipt matching -------------------------------------------
const amtKey = (a) => Math.round(Math.abs(a) * 100)

function fuzzyMerchant(a, b) {
  const x = (a || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  const y = (b || '').toLowerCase().replace(/[^a-z0-9]/g, '')
  if (!x || !y) return false
  return x.includes(y) || y.includes(x) || x.slice(0, 5) === y.slice(0, 5)
}

const daysApart = (d1, d2) => {
  if (!d1 || !d2) return Infinity
  return Math.abs((new Date(d1) - new Date(d2)) / 86400000)
}

// Remove near-identical rows (same amount + date + fuzzy merchant) that arrive
// from overlapping exports.
export function dedupe(txns) {
  const seen = []
  const kept = []
  for (const t of txns) {
    const dup = seen.find(
      (s) => amtKey(s.amount) === amtKey(t.amount) && daysApart(s.date, t.date) <= 1 && fuzzyMerchant(s.merchant || s.description, t.merchant || t.description),
    )
    if (dup) continue
    seen.push(t)
    kept.push(t)
  }
  return kept
}

// Attach receipts to matching statement lines (same amount within a few days)
// so a receipt enriches a bank row rather than duplicating it. Returns
// { txns, matched, unmatchedReceipts }.
export function reconcileReceipts(statementTxns, receipts) {
  const txns = statementTxns.map((t) => ({ ...t }))
  const unmatched = []
  let matched = 0
  for (const r of receipts) {
    const hit = txns.find(
      (t) => t.kind === 'txn' && amtKey(t.amount) === amtKey(r.amount) && amtKey(r.amount) > 0 && daysApart(t.date, r.date) <= 4,
    )
    if (hit) {
      hit.receipt = { merchant: r.merchant, total: Math.abs(r.amount), date: r.date, source: r.source }
      if (!hit.date && r.date) hit.date = r.date
      if (r.merchant && (!hit.merchant || hit.merchant.length < 3)) hit.merchant = r.merchant
      matched++
    } else {
      unmatched.push(r)
    }
  }
  return { txns: [...txns, ...unmatched], matched, unmatchedReceipts: unmatched.length }
}

export function detectKind(fileName) {
  const n = fileName.toLowerCase()
  if (/\.(csv|tsv|txt)$/.test(n)) return 'csv'
  if (/\.(xlsx|xls)$/.test(n)) return 'xlsx'
  if (/\.pdf$/.test(n)) return 'pdf'
  if (/\.(png|jpe?g|webp|gif|heic)$/.test(n)) return 'image'
  return 'unknown'
}
