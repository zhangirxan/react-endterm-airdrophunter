import { useState } from 'react'
import FormField from './FormField.jsx'
import { validateWallet } from '../api/models.js'

const EMPTY = { label: '', address: '', chainId: '', budgetUsd: '', notes: '' }

// a random-looking test address, so nobody has to paste a real one
function randomAddress() {
  const hex = Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('')
  return `0x${hex}`
}

// Used for creating and for editing (then `initial` is the wallet)
export default function WalletForm({ initial, chains, onSubmit, onCancel }) {
  const [values, setValues] = useState(() =>
    initial ? { ...EMPTY, ...initial, budgetUsd: String(initial.budgetUsd) } : EMPTY
  )
  const [touched, setTouched] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const errors = validateWallet(values, chains)
  const shown = touched ? errors : {}

  function change(field, value) {
    setValues((prev) => ({ ...prev, [field]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setTouched(true)
    if (Object.keys(errors).length) return

    setSaving(true)
    setError('')
    try {
      await onSubmit(values)
      if (!initial) {
        setValues(EMPTY)
        setTouched(false)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="wallet-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <FormField label="Name" error={shown.label}>
          <input value={values.label} onChange={(e) => change('label', e.target.value)} placeholder="Main farmer" maxLength={40} />
        </FormField>

        <FormField label="Main network" error={shown.chainId}>
          <select value={values.chainId} onChange={(e) => change('chainId', e.target.value)}>
            <option value="">Choose…</option>
            {chains.map((chain) => (
              <option key={chain.id} value={chain.id}>{chain.name}</option>
            ))}
          </select>
        </FormField>

        <FormField label="Address" error={shown.address} wide>
          <div className="input-with-button">
            <input value={values.address} onChange={(e) => change('address', e.target.value)} placeholder="0x…" spellCheck={false} className="mono" />
            <button type="button" className="btn ghost small" onClick={() => change('address', randomAddress())}>
              Generate
            </button>
          </div>
        </FormField>

        <FormField label="Gas budget, USD" error={shown.budgetUsd}>
          <input type="number" min="0" step="1" inputMode="decimal" value={values.budgetUsd} onChange={(e) => change('budgetUsd', e.target.value)} placeholder="100" />
        </FormField>

        <FormField label="Notes" error={shown.notes}>
          <input value={values.notes} onChange={(e) => change('notes', e.target.value)} placeholder="Optional" />
        </FormField>
      </div>

      {error && <p className="auth-error">{error}</p>}

      <div className="form-actions">
        {onCancel && (
          <button type="button" className="btn ghost" onClick={onCancel} disabled={saving}>Cancel</button>
        )}
        <button type="submit" className="btn primary" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Save changes' : 'Add wallet'}
        </button>
      </div>
    </form>
  )
}
