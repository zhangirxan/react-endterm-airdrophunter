import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useApp } from '../context/AppContext.jsx'
import useHunts from '../hooks/useHunts.js'
import { getProgress } from '../services/huntLogic.js'
import { HUNT_STATUS_LABELS } from '../api/models.js'
import { money } from '../utils/format.js'

// "Put a wallet on this project" - the main business operation
export default function StartHuntPanel({ project }) {
  const { user } = useAuth()
  const { notify } = useApp()
  const { hunts, wallets, balances, loading, start } = useHunts()
  const navigate = useNavigate()
  const location = useLocation()

  const [walletId, setWalletId] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const projectHunts = hunts.filter((hunt) => hunt.projectId === project.id)

  if (!user) {
    return (
      <aside className="hunt-panel">
        <h2>Farm this airdrop</h2>
        <p className="muted">Log in to put one of your wallets on {project.name} and track the tasks.</p>
        <Link to="/login" state={{ from: location }} className="btn primary">Log in to start</Link>
      </aside>
    )
  }

  async function handleStart(e) {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      const huntId = await start(project, walletId)
      notify(`Hunt started: ${project.name}`)
      navigate(`/hunts/${huntId}`)
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  const ended = project.status === 'ended'
  const selected = walletId ? balances[walletId] : null

  return (
    <aside className="hunt-panel">
      <h2>Farm this airdrop</h2>

      {projectHunts.length > 0 && (
        <ul className="mini-hunts">
          {projectHunts.map((hunt) => (
            <li key={hunt.id}>
              <Link to={`/hunts/${hunt.id}`}>
                <b>{hunt.walletLabel}</b>
                <span>{HUNT_STATUS_LABELS[hunt.status]} · {getProgress(hunt).percent}%</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {ended ? (
        <p className="muted">This campaign has ended. New hunts can't be started.</p>
      ) : loading ? (
        <p className="muted">Loading your wallets…</p>
      ) : wallets.length === 0 ? (
        <>
          <p className="muted">You need a wallet with a gas budget first.</p>
          <Link to="/wallets" className="btn primary">Add a wallet</Link>
        </>
      ) : (
        <form onSubmit={handleStart} className="hunt-form">
          <label className="form-field">
            <span className="form-label">Wallet</span>
            <select value={walletId} onChange={(e) => { setWalletId(e.target.value); setError('') }} required>
              <option value="">Choose a wallet…</option>
              {wallets.map((wallet) => (
                <option key={wallet.id} value={wallet.id}>
                  {wallet.label} — {money(balances[wallet.id]?.left)} left
                </option>
              ))}
            </select>
          </label>

          {selected && (
            <p className="muted small">
              Tasks need about {money(project.estCost)}. After them: {money(Math.max(selected.left - project.estCost, 0))} left.
            </p>
          )}

          {error && <p className="auth-error">{error}</p>}

          <button type="submit" className="btn primary" disabled={!walletId || saving}>
            {saving ? 'Starting…' : 'Start hunt'}
          </button>
        </form>
      )}
    </aside>
  )
}
