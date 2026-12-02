import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useApp } from '../context/AppContext.jsx'
import useWatchlist from '../hooks/useWatchlist.js'
import useDashboard from '../hooks/useDashboard.js'
import useHunts from '../hooks/useHunts.js'
import { EmptyState } from '../components/StatusView.jsx'
import { HUNT_STATUS_LABELS } from '../api/models.js'
import { deadlineText, formatDate, money } from '../utils/format.js'

function WatchItem({ item, onSave, onRemove }) {
  const [editing, setEditing] = useState(false)
  const [note, setNote] = useState(item.note || '')

  async function save(e) {
    e.preventDefault()
    await onSave(item.projectId, note)
    setEditing(false)
  }

  return (
    <li className="watch-item">
      <div className="watch-item-main">
        <Link to={`/projects/${item.projectId}`} className="text-link">{item.name}</Link>
        <span className="muted small">{deadlineText(item.deadline)}</span>
      </div>

      {editing ? (
        <form onSubmit={save} className="note-form">
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={120} placeholder="Your note" aria-label="Note" autoFocus />
          <button type="submit" className="btn primary small">Save</button>
          <button type="button" className="btn ghost small" onClick={() => setEditing(false)}>Cancel</button>
        </form>
      ) : (
        <div className="watch-item-actions">
          <span className="muted small">{item.note || 'No note'}</span>
          <button type="button" className="link-btn" onClick={() => setEditing(true)}>Edit note</button>
          <button type="button" className="link-btn danger" onClick={() => onRemove(item.projectId)}>Remove</button>
        </div>
      )}
    </li>
  )
}

export default function ProfilePage() {
  const { user } = useAuth()
  const { notify } = useApp()
  const { items, updateNote, remove } = useWatchlist()
  const { hunts } = useHunts()
  const { totals } = useDashboard()

  const name = user.displayName || user.email.split('@')[0]
  const recent = hunts.slice(0, 5)

  async function handleSave(projectId, note) {
    try {
      await updateNote(projectId, note)
      notify('Note saved')
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  async function handleRemove(projectId) {
    try {
      await remove(projectId)
      notify('Removed from watchlist')
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  return (
    <div className="page">
      <section className="card profile-head">
        <span className="avatar big">{name[0].toUpperCase()}</span>
        <div>
          <h1>{name}</h1>
          <p className="muted">{user.email}</p>
          <p className="muted small">
            Member since {formatDate(user.metadata.creationTime)} · last login {formatDate(user.metadata.lastSignInTime)}
          </p>
        </div>
        <dl className="profile-stats">
          <div><dt>Hunts</dt><dd>{hunts.length}</dd></div>
          <div><dt>Earned</dt><dd>{money(totals.earned)}</dd></div>
          <div><dt>Profit</dt><dd className={totals.profit >= 0 ? 'reward' : 'loss'}>{money(totals.profit)}</dd></div>
        </dl>
      </section>

      <div className="dash-grid two">
        <section className="card">
          <h2>Watchlist ({items.length})</h2>
          {items.length === 0 ? (
            <EmptyState title="Nothing saved" text="Press ☆ on any project to keep an eye on it." />
          ) : (
            <ul className="watch-list">
              {items.map((item) => (
                <WatchItem key={item.projectId} item={item} onSave={handleSave} onRemove={handleRemove} />
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <div className="section-head">
            <h2>Recent activity</h2>
            <Link to="/hunts" className="text-link">All hunts</Link>
          </div>
          {recent.length === 0 ? (
            <EmptyState title="No hunts yet" text="Your started hunts will show up here." />
          ) : (
            <ul className="activity">
              {recent.map((hunt) => (
                <li key={hunt.id}>
                  <Link to={`/hunts/${hunt.id}`}>
                    <b>{hunt.projectName}</b> with {hunt.walletLabel}
                  </Link>
                  <span className={`status-pill ${hunt.status}`}>{HUNT_STATUS_LABELS[hunt.status]}</span>
                  <span className="muted small">{formatDate(hunt.startedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
