import React from 'react'
import { I } from '../icons.jsx'

const ICON = {
  success: { node: I.Check, cls: 'toast-icon-success' },
  warn: { node: I.AlertTriangle, cls: 'toast-icon-warn' },
  error: { node: I.AlertCircle, cls: 'toast-icon-error' },
  info: { node: I.Info, cls: 'toast-icon-info' },
}

export function ToastStack({ toasts }) {
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => {
        const cfg = ICON[t.kind] || ICON.info
        const IconNode = cfg.node
        return (
          <div className="toast" key={t.id}>
            <span className={`toast-icon ${cfg.cls}`}><IconNode size={16} /></span>
            <span className="toast-msg">{t.msg}</span>
          </div>
        )
      })}
    </div>
  )
}
