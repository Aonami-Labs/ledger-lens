// ---------------------------------------------------------------------------
// categorize.js — the rules-first engine.
//
// Three layers, in order of authority:
//   1. manual overrides  — the user's remembered corrections (method 'manual')
//   2. deterministic rules — bundled merchant/keyword map (method 'rule')
//   3. AI remainder        — only what 1 & 2 couldn't place (method 'ai', wired in ai.js)
//
// Every categorised row carries WHY it got its category: { category, method,
// reason, confidence, basis }. Nothing is a black box.
// ---------------------------------------------------------------------------
import defaultRules from './rules.default.json'

// Fixed, startup-appropriate taxonomy. Kept small on purpose so categorisation
// is consistent and exports stay clean. The AI may only return labels from here.
export const CATEGORIES = [
  'Payroll & Contractors',
  'Software/SaaS',
  'Cloud/Hosting',
  'Marketing & Ads',
  'Travel',
  'Meals & Entertainment',
  'Office & Supplies',
  'Professional Fees',
  'Banking & Fees',
  'Taxes',
  'Equipment/Hardware',
  'R&D',
  'Other',
]

export const UNCATEGORIZED = 'Uncategorized'
export const REVIEW_CONFIDENCE = 0.7 // AI rows below this land in "Needs review"

export function isValidCategory(c) {
  return CATEGORIES.includes(c)
}

// Short keys for compact category chips in the UI.
export const CATEGORY_SHORT = {
  'Payroll & Contractors': 'Payroll',
  'Software/SaaS': 'Software',
  'Cloud/Hosting': 'Cloud',
  'Marketing & Ads': 'Marketing',
  'Travel': 'Travel',
  'Meals & Entertainment': 'Meals',
  'Office & Supplies': 'Office',
  'Professional Fees': 'Pro Fees',
  'Banking & Fees': 'Banking',
  'Taxes': 'Taxes',
  'Equipment/Hardware': 'Hardware',
  'R&D': 'R&D',
  'Other': 'Other',
  [UNCATEGORIZED]: 'Uncategorized',
}

// ---- Overrides ------------------------------------------------------------
// User corrections are stored as exact-merchant -> category. The merchant key is
// normalised (lowercased, collapsed whitespace) so re-imports stay stable.
export function normKey(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim()
}

export function makeOverrides(initial = {}) {
  return { ...initial }
}

// ---- The engine -----------------------------------------------------------
function haystack(txn) {
  return normKey(`${txn.merchant || ''} ${txn.description || ''} ${txn.raw || ''}`)
}

function matchRule(hay, ruleset) {
  for (const r of ruleset) {
    for (const term of r.terms) {
      if (hay.includes(term)) return r
    }
  }
  return null
}

// Categorise a single transaction through layers 1 and 2. Returns a fresh object;
// never mutates input. Income/credits (amount >= 0) are left for the user unless a
// rule explicitly matches — most credits aren't expenses.
export function categorizeTxn(txn, { overrides = {}, rules = defaultRules.rules } = {}) {
  const hay = haystack(txn)

  // Layer 1 — manual memory. Match on merchant first, then any override term in hay.
  const mkey = normKey(txn.merchant || txn.description)
  if (overrides[mkey] && isValidCategory(overrides[mkey])) {
    return {
      ...txn,
      category: overrides[mkey],
      method: 'manual',
      confidence: 1,
      reason: 'Remembered correction',
      basis: `override · "${mkey}"`,
    }
  }
  for (const key of Object.keys(overrides)) {
    if (key && hay.includes(key) && isValidCategory(overrides[key])) {
      return {
        ...txn,
        category: overrides[key],
        method: 'manual',
        confidence: 1,
        reason: 'Remembered correction',
        basis: `override · "${key}"`,
      }
    }
  }

  // Layer 2 — deterministic rules.
  const r = matchRule(hay, rules)
  if (r) {
    return {
      ...txn,
      category: r.category,
      method: 'rule',
      confidence: 1,
      reason: `Matched ${r.label}`,
      basis: `rule:${r.id}`,
    }
  }

  // Unmatched — left for the AI remainder or manual tagging.
  return {
    ...txn,
    category: UNCATEGORIZED,
    method: 'none',
    confidence: 0,
    reason: 'No rule matched — needs AI or manual review',
    basis: null,
  }
}

export function categorizeAll(txns, opts = {}) {
  return txns.map((t) => categorizeTxn(t, opts))
}

// A row needs review if it's still uncategorised, or the AI placed it with low
// confidence. Manual + rule rows are trusted.
export function needsReview(row) {
  if (row.category === UNCATEGORIZED || row.method === 'none') return true
  if (row.method === 'ai' && (row.confidence ?? 0) < REVIEW_CONFIDENCE) return true
  return false
}

// Count how many rows each layer settled, for the post-categorisation toast.
export function methodBreakdown(rows) {
  const b = { rule: 0, ai: 0, manual: 0, none: 0, review: 0 }
  for (const r of rows) {
    b[r.method] = (b[r.method] || 0) + 1
    if (needsReview(r)) b.review++
  }
  return b
}
