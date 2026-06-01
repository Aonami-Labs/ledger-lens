import React, { useMemo } from 'react'
import { I } from '../icons.jsx'
import { CATEGORIES, UNCATEGORIZED } from '../categorize.js'
import { fmtMoney, fmtCompact, fmtMonth, monthKey, curSymbol } from '../format.js'

function analyse(rows) {
  let totalSpend = 0, uncategorised = 0
  const byCat = new Map()
  const byMonth = new Map()
  for (const r of rows) {
    if (r.category === UNCATEGORIZED || r.method === 'none') uncategorised++
    if (r.amount < 0) {
      const spend = Math.abs(r.amount)
      totalSpend += spend
      const cat = r.category === UNCATEGORIZED ? 'Uncategorized' : r.category
      byCat.set(cat, (byCat.get(cat) || 0) + spend)
      const mk = monthKey(r.date)
      if (mk) byMonth.set(mk, (byMonth.get(mk) || 0) + spend)
    }
  }
  const catList = [...byCat.entries()].map(([category, spend]) => ({ category, spend })).sort((a, b) => b.spend - a.spend)
  const months = [...byMonth.entries()].map(([m, spend]) => ({ m, spend })).sort((a, b) => a.m.localeCompare(b.m))
  const latest = months.length ? months[months.length - 1] : null
  return { totalSpend, uncategorised, catList, months, latest, top: catList[0] || null }
}

function TrendChart({ months, cur }) {
  if (months.length < 2) return <div className="trend-empty">Need at least two months of data for a trend.</div>
  const W = 520, H = 200, padL = 8, padR = 8, padT = 16, padB = 24
  const max = Math.max(...months.map((m) => m.spend)) || 1
  const innerW = W - padL - padR, innerH = H - padT - padB
  const x = (i) => padL + (months.length === 1 ? innerW / 2 : (i / (months.length - 1)) * innerW)
  const y = (v) => padT + innerH - (v / max) * innerH
  const pts = months.map((m, i) => [x(i), y(m.spend)])
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
  const area = `${line} L${pts[pts.length - 1][0].toFixed(1)} ${padT + innerH} L${pts[0][0].toFixed(1)} ${padT + innerH} Z`
  return (
    <svg className="trend-svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      {[0, 0.5, 1].map((f) => <line key={f} className="grid-line" x1={padL} x2={W - padR} y1={padT + innerH * f} y2={padT + innerH * f} />)}
      <path className="area" d={area} />
      <path className="line" d={line} />
      {pts.map((p, i) => <circle key={i} className="pt" cx={p[0]} cy={p[1]} r="3.2" />)}
      {months.map((m, i) => <text key={m.m} className="axis-x" x={x(i)} y={H - 6} textAnchor="middle">{fmtMonth(m.m)}</text>)}
      <text className="axis-y" x={padL} y={padT - 4}>{fmtCompact(max, cur)}</text>
    </svg>
  )
}

export function Dashboard({ rows, cur }) {
  const a = useMemo(() => analyse(rows), [rows])
  const maxCat = a.catList[0]?.spend || 1

  return (
    <div>
      <div className="dash-header">
        <div className="dash-id">
          <span className="di-name">Spend dashboard</span>
          <span className="di-meta">{rows.length} transactions · {a.catList.length} categories with spend</span>
        </div>
      </div>

      <div className="kpi-strip">
        <div className="kpi">
          <span className="label"><I.Wallet size={14} /> Total spend</span>
          <span className="num"><span className="cur">{curSymbol(cur)}</span>{Math.round(a.totalSpend).toLocaleString(cur === 'INR' ? 'en-IN' : 'en-US')}</span>
          <span className="sub">across all categorised periods</span>
        </div>
        <div className="kpi">
          <span className="label"><I.Calendar size={14} /> Latest month</span>
          <span className="num"><span className="cur">{curSymbol(cur)}</span>{a.latest ? Math.round(a.latest.spend).toLocaleString(cur === 'INR' ? 'en-IN' : 'en-US') : '0'}</span>
          <span className="sub">{a.latest ? fmtMonth(a.latest.m) : 'no dated rows'}</span>
        </div>
        <div className={`kpi ${a.uncategorised > 0 ? 'is-flag' : ''}`}>
          <span className="label"><I.AlertTriangle size={14} /> Uncategorised</span>
          <span className="num">{a.uncategorised}</span>
          <span className="sub">{a.uncategorised === 0 ? 'all rows categorised' : 'rows still need a category'}</span>
        </div>
        <div className="kpi">
          <span className="label"><I.Tag size={14} /> Top category</span>
          <span className="num" style={{ fontSize: 22 }}>{a.top ? a.top.category : '—'}</span>
          <span className="sub">{a.top ? fmtMoney(a.top.spend, cur) : 'no spend yet'}</span>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card chart-box">
          <div className="cb-title">Spend by category</div>
          {a.catList.length ? (
            <div className="cat-bars">
              {a.catList.map((c) => (
                <div className="cat-bar-row" key={c.category}>
                  <span className="cbr-label" title={c.category}>{c.category}</span>
                  <span className="cbr-track"><span className="cbr-fill" style={{ width: `${Math.max(2, (c.spend / maxCat) * 100)}%`, background: c.category === 'Uncategorized' ? 'var(--warning)' : 'var(--blue)' }} /></span>
                  <span className="cbr-val">{fmtMoney(c.spend, cur)}</span>
                </div>
              ))}
            </div>
          ) : <div className="trend-empty">No spend to chart yet.</div>}
        </div>

        <div className="card chart-box">
          <div className="cb-title">Monthly spend trend</div>
          <TrendChart months={a.months} cur={cur} />
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <div className="card-head"><div className="ch-titles"><span className="eyebrow">Summary</span><span className="h-card">Category breakdown</span></div></div>
        <div className="tbl-wrap">
          <table className="tbl summary-tbl">
            <thead><tr><th>Category</th><th className="right">Transactions</th><th className="right">Total spend</th><th className="right">Share</th></tr></thead>
            <tbody>
              {a.catList.map((c) => {
                const count = rows.filter((r) => (r.category === UNCATEGORIZED ? 'Uncategorized' : r.category) === c.category && r.amount < 0).length
                return (
                  <tr key={c.category}>
                    <td>{c.category}</td>
                    <td className="num-col right">{count}</td>
                    <td className="num-col right">{fmtMoney(c.spend, cur)}</td>
                    <td className="num-col right">{((c.spend / (a.totalSpend || 1)) * 100).toFixed(1)}%</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
