import React from 'react'

const FIELDS = [
  { key: 'date', label: 'Date', required: true, hint: 'Transaction or value date' },
  { key: 'description', label: 'Description', required: true, hint: 'Narration / merchant / particulars' },
]

export function ColumnMapper({ statement, onChange }) {
  const { headers, rows, mapping, fileName } = statement
  const set = (patch) => onChange({ ...mapping, ...patch })
  const options = ['', ...headers]

  const Select = ({ value, onSelect }) => (
    <select className="login-input" style={{ height: 40 }} value={value} onChange={(e) => onSelect(e.target.value)}>
      {options.map((h) => <option key={h} value={h}>{h === '' ? '— none —' : h}</option>)}
    </select>
  )

  return (
    <div className="card" style={{ marginTop: 16 }}>
      <div className="card-head">
        <div className="ch-titles">
          <span className="eyebrow">Map columns</span>
          <span className="h-card" style={{ textTransform: 'none' }}>{fileName}</span>
        </div>
        <span className="chip chip-grey">{rows.length} rows</span>
      </div>

      <div className="mapper">
        <div className="mapper-grid">
          {FIELDS.map((f) => (
            <React.Fragment key={f.key}>
              <div className="mg-label">{f.label}{f.required && <span className="req">*</span>}<div className="mg-hint">{f.hint}</div></div>
              <Select value={mapping[f.key]} onSelect={(v) => set({ [f.key]: v })} />
            </React.Fragment>
          ))}

          <div className="mg-label">Amount columns<div className="mg-hint">How is spend recorded?</div></div>
          <div className="filter-row">
            <button className={`chip-btn ${mapping.amountMode === 'split' ? 'active' : ''}`} onClick={() => set({ amountMode: 'split' })}>Debit + Credit</button>
            <button className={`chip-btn ${mapping.amountMode === 'single' ? 'active' : ''}`} onClick={() => set({ amountMode: 'single' })}>Single amount</button>
          </div>

          {mapping.amountMode === 'split' ? (
            <>
              <div className="mg-label">Debit / out<div className="mg-hint">Money leaving the account</div></div>
              <Select value={mapping.debit} onSelect={(v) => set({ debit: v })} />
              <div className="mg-label">Credit / in<div className="mg-hint">Money coming in</div></div>
              <Select value={mapping.credit} onSelect={(v) => set({ credit: v })} />
            </>
          ) : (
            <>
              <div className="mg-label">Amount<div className="mg-hint">Signed amount column</div></div>
              <Select value={mapping.amount} onSelect={(v) => set({ amount: v })} />
              <div className="mg-label">Sign<div className="mg-hint">Are expenses positive numbers?</div></div>
              <label className="check-row"><input type="checkbox" checked={mapping.expensesPositive} onChange={(e) => set({ expensesPositive: e.target.checked })} /> Expenses are positive — flip them to negative</label>
            </>
          )}
        </div>

        <div>
          <div className="eyebrow-muted" style={{ marginBottom: 8 }}>Preview · first 4 rows</div>
          <div className="preview-tbl-wrap">
            <table className="preview-tbl">
              <thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {rows.slice(0, 4).map((r, i) => (
                  <tr key={i}>{headers.map((h) => <td key={h}>{String(r[h] ?? '')}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
