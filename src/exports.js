// exports.js — accountant-ready outputs + the sticky rules.json overrides.
// All generated locally; nothing leaves the browser.
import Papa from 'papaparse'
import { CATEGORIES, UNCATEGORIZED } from './categorize.js'

function download(filename, text, mime = 'text/csv;charset=utf-8') {
  const blob = new Blob([text], { type: mime })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(a.href)
}

// Categorised ledger: date, description, amount, category, method — the file an
// accountant can actually use. Amount is signed (negative = expense).
export function buildLedgerCsv(rows) {
  const data = rows.map((r) => ({
    date: r.date || '',
    description: r.description || '',
    merchant: r.merchant || '',
    amount: Number(r.amount.toFixed(2)),
    category: r.category === UNCATEGORIZED ? '' : r.category,
    method: r.method,
    reason: r.reason || '',
  }))
  return Papa.unparse(data, { columns: ['date', 'description', 'merchant', 'amount', 'category', 'method', 'reason'] })
}

// Category summary: one row per category with count + total spend (expenses only).
export function buildSummaryCsv(rows) {
  const map = new Map()
  for (const c of [...CATEGORIES, UNCATEGORIZED]) map.set(c, { count: 0, spend: 0 })
  for (const r of rows) {
    const m = map.get(r.category) || map.get(UNCATEGORIZED)
    m.count++
    if (r.amount < 0) m.spend += Math.abs(r.amount)
  }
  const data = [...map.entries()]
    .filter(([, v]) => v.count > 0)
    .map(([category, v]) => ({ category: category === UNCATEGORIZED ? 'Uncategorized' : category, transactions: v.count, total_spend: Number(v.spend.toFixed(2)) }))
  return Papa.unparse(data, { columns: ['category', 'transactions', 'total_spend'] })
}

// rules.json — the user's remembered corrections. Re-importable next session so
// categorisation improves over time without any backend.
export function buildRulesJson(overrides) {
  return JSON.stringify({
    schema: 'ledger-lens/overrides',
    version: 1,
    exportedAt: new Date().toISOString(),
    overrides: Object.entries(overrides).map(([match, category]) => ({ match, category })),
  }, null, 2)
}

export function parseRulesJson(text) {
  const obj = JSON.parse(text)
  const out = {}
  const list = Array.isArray(obj) ? obj : obj.overrides || []
  for (const o of list) {
    if (o && o.match && o.category) out[String(o.match).toLowerCase().trim()] = o.category
  }
  return out
}

export function exportLedger(rows) { download('ledger-categorized.csv', buildLedgerCsv(rows)) }
export function exportSummary(rows) { download('ledger-category-summary.csv', buildSummaryCsv(rows)) }
export function exportRules(overrides) { download('rules.json', buildRulesJson(overrides), 'application/json') }
