// format.js — display helpers. Currency follows the app's currency setting
// (₹ INR or $ USD). All data values render in mono with tabular numerals (CSS).

const SYMBOL = { INR: '₹', USD: '$' }
const LOCALE = { INR: 'en-IN', USD: 'en-US' }

export function fmtMoney(n, cur = 'INR', { decimals = 0 } = {}) {
  if (n === Infinity) return '∞'
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  const body = Math.abs(n).toLocaleString(LOCALE[cur] || 'en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
  return `${n < 0 ? '-' : ''}${SYMBOL[cur] || ''} ${body}`
}

export function curSymbol(cur = 'INR') {
  return SYMBOL[cur] || ''
}

// Compact for chart axes: ₹1.2L / $84k style.
export function fmtCompact(n, cur = 'INR') {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  const sym = SYMBOL[cur] || ''
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  if (cur === 'INR') {
    if (abs >= 1e7) return `${sign}${sym}${(abs / 1e7).toFixed(1)}Cr`
    if (abs >= 1e5) return `${sign}${sym}${(abs / 1e5).toFixed(1)}L`
    if (abs >= 1e3) return `${sign}${sym}${Math.round(abs / 1e3)}k`
  } else {
    if (abs >= 1e6) return `${sign}${sym}${(abs / 1e6).toFixed(1)}M`
    if (abs >= 1e3) return `${sign}${sym}${Math.round(abs / 1e3)}k`
  }
  return `${sign}${sym}${Math.round(abs)}`
}

// 'YYYY-MM' -> 'Apr 26'
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export function fmtMonth(key) {
  const m = /^(\d{4})-(\d{2})$/.exec(key)
  if (!m) return key
  return `${MONTHS[+m[2] - 1]} ${m[1].slice(2)}`
}

// 'YYYY-MM-DD' -> '05 Apr 2026'
export function fmtDate(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '')
  if (!m) return '—'
  return `${m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}`
}

export function monthKey(s) {
  const m = /^(\d{4})-(\d{2})/.exec(s || '')
  return m ? `${m[1]}-${m[2]}` : null
}
