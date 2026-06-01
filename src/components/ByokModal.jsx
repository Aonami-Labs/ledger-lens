import React, { useEffect, useState } from 'react'
import { I } from '../icons.jsx'
import {
  PROVIDER_LIST, providerOf, defaultModelFor, keyLooksValid, DEFAULT_PROVIDER,
} from '../ai.js'

export function ByokModal({ open, provider, apiKey, model, remember, onSave, onClear, onClose }) {
  const [draftProvider, setDraftProvider] = useState(provider || DEFAULT_PROVIDER)
  const [draftKey, setDraftKey] = useState(apiKey || '')
  const [draftModel, setDraftModel] = useState(model || defaultModelFor(provider || DEFAULT_PROVIDER))
  const [draftRemember, setDraftRemember] = useState(!!remember)
  const [show, setShow] = useState(false)

  useEffect(() => {
    if (open) {
      const p = provider || DEFAULT_PROVIDER
      setDraftProvider(p)
      setDraftKey(apiKey || '')
      setDraftModel(model || defaultModelFor(p))
      setDraftRemember(!!remember)
      setShow(false)
    }
  }, [open, provider, apiKey, model, remember])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const prov = providerOf(draftProvider)
  const trimmed = draftKey.trim()
  const looksValid = keyLooksValid(draftProvider, trimmed)

  // Switching provider resets the key (keys aren't interchangeable) and model.
  const pickProvider = (id) => {
    setDraftProvider(id)
    setDraftModel(defaultModelFor(id))
    if (!keyLooksValid(id, draftKey)) setDraftKey('')
  }

  const save = () => { if (trimmed) onSave({ provider: draftProvider, apiKey: trimmed, model: draftModel, remember: draftRemember }) }

  return (
    <div className="modal-back" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="AI categorisation settings">
        <div className="modal-head">
          <div className="mh-titles">
            <span className="eyebrow">AI remainder · bring your own key</span>
            <span className="h-card">Connect an AI provider</span>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close"><I.X size={16} /></button>
        </div>

        <div className="modal-body">
          <p className="muted" style={{ fontSize: 12.5, lineHeight: 1.6 }}>
            The rules engine categorises known merchants offline, for free. The AI only handles the
            ambiguous remainder — it returns categories from the fixed taxonomy, never amounts. The key is
            sent to exactly one place: <span className="mono">{prov.endpoint}</span>.
          </p>

          <label className="field-label">Provider</label>
          <div className="filter-row" style={{ marginBottom: 4 }}>
            {PROVIDER_LIST.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`chip-btn ${draftProvider === p.id ? 'active' : ''}`}
                onClick={() => pickProvider(p.id)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <label className="field-label">{prov.label} API key</label>
          <div className="key-row">
            <input
              className="login-input mono"
              type={show ? 'text' : 'password'}
              placeholder={prov.keyHint}
              value={draftKey}
              spellCheck={false}
              autoComplete="off"
              onChange={(e) => setDraftKey(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && save()}
            />
            <button className="btn btn-outline btn-icon" type="button" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide key' : 'Show key'}>
              <I.Eye size={16} />
            </button>
          </div>
          {trimmed && !looksValid && <span className="field-hint warn">{prov.label} keys usually start with “{prov.keyPrefix}”.</span>}

          <label className="field-label">Model</label>
          <select className="login-input" value={draftModel} onChange={(e) => setDraftModel(e.target.value)}>
            {prov.models.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}
          </select>

          <label className="check-row" style={{ marginTop: 4 }}>
            <input type="checkbox" checked={draftRemember} onChange={(e) => setDraftRemember(e.target.checked)} />
            Remember this key in this browser
          </label>
          {draftRemember && (
            <div className="warn-note">
              <I.AlertTriangle size={15} />
              Stored as plaintext in localStorage on this device. Only enable on a machine you trust. Use “Forget key” to remove it.
            </div>
          )}
        </div>

        <div className="modal-foot">
          <span className="muted" style={{ fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <I.Shield size={13} /> {apiKey ? `Key connected · ${providerOf(provider).label}` : 'No key stored'}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            {apiKey && <button className="btn btn-ghost" onClick={onClear}>Forget key</button>}
            <button className="btn btn-blue" disabled={!trimmed} onClick={save}><I.Key size={15} /> Save key</button>
          </div>
        </div>
      </div>
    </div>
  )
}
