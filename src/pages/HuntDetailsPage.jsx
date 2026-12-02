import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import useHunts from '../hooks/useHunts.js'
import { useChains } from '../hooks/useProjects.js'
import { useApp } from '../context/AppContext.jsx'
import { ChainBadge, ProgressBar } from '../components/ProjectBits.jsx'
import { EmptyState, ErrorState, Loader } from '../components/StatusView.jsx'
import { getProgress } from '../services/huntLogic.js'
import { HUNT_STATUS_LABELS } from '../api/models.js'
import { deadlineText, formatDate, money } from '../utils/format.js'

export default function HuntDetailsPage() {
  const { id } = useParams()
  const { hunts, balances, loading, error, doTask, claim, drop } = useHunts()
  const { chainById } = useChains()
  const { notify } = useApp()
  const navigate = useNavigate()

  const [busyTask, setBusyTask] = useState(null)
  const [claiming, setClaiming] = useState(false)
  const [confirmDrop, setConfirmDrop] = useState(false)

  if (loading) return <Loader text="Loading hunt…" />
  if (error) return <ErrorState message={error} />

  const hunt = hunts.find((h) => h.id === id)
  if (!hunt) {
    return (
      <EmptyState title="Hunt not found" text="It was dropped or never existed.">
        <Link to="/hunts" className="btn primary">My hunts</Link>
      </EmptyState>
    )
  }

  const progress = getProgress(hunt)
  const balance = balances[hunt.walletId]
  const finished = hunt.status !== 'farming' && hunt.status !== 'ready'

  async function handleTask(taskId) {
    setBusyTask(taskId)
    try {
      await doTask(hunt, taskId)
    } catch (err) {
      notify(err.message, 'error')
    }
    setBusyTask(null)
  }

  async function handleClaim() {
    setClaiming(true)
    try {
      const result = await claim(hunt)
      notify(result.status === 'claimed' ? `Airdrop received: ${money(result.rewardUsd)}!` : 'No airdrop for this wallet this time.', result.status === 'claimed' ? 'success' : 'error')
    } catch (err) {
      notify(err.message, 'error')
    }
    setClaiming(false)
  }

  async function handleDrop() {
    try {
      await drop(hunt)
      notify(`Hunt for ${hunt.projectName} dropped`)
      navigate('/hunts')
    } catch (err) {
      notify(err.message, 'error')
    }
  }

  return (
    <div className="page">
      <Link to="/hunts" className="back-link">← My hunts</Link>

      <header className="page-head">
        <div>
          <h1>{hunt.projectName}</h1>
          <p className="muted">
            Wallet <b>{hunt.walletLabel}</b> · started {formatDate(hunt.startedAt)} · <Link to={`/projects/${hunt.projectId}`} className="text-link">project page</Link>
          </p>
        </div>
        <span className={`status-pill big ${hunt.status}`}>{HUNT_STATUS_LABELS[hunt.status]}</span>
      </header>

      <div className="details-layout">
        <section className="card">
          <div className="section-head">
            <h2>Tasks</h2>
            <span className="muted">{progress.done}/{progress.total} done</span>
          </div>
          <ProgressBar percent={progress.percent} label="Tasks done" />

          <ul className="checklist">
            {hunt.tasks.map((task) => (
              <li key={task.id} className={task.done ? 'done' : ''}>
                <span className="check" aria-hidden="true">{task.done ? '✓' : ''}</span>
                <div>
                  <span>{task.title}</span>
                  <span className="muted small">
                    {task.done ? `paid ${money(task.spentUsd)} gas` : `≈ ${task.costUsd ? money(task.costUsd) : 'free'}`}
                  </span>
                </div>
                {!task.done && hunt.status === 'farming' && (
                  <button type="button" className="btn ghost small" disabled={busyTask !== null} onClick={() => handleTask(task.id)}>
                    {busyTask === task.id ? 'Sending…' : 'Do it'}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        <aside className="hunt-panel">
          <dl className="facts single">
            <div><dt>Network</dt><dd><ChainBadge chain={chainById[hunt.chainId]} /></dd></div>
            <div><dt>Gas spent</dt><dd>{money(hunt.spentUsd)}</dd></div>
            <div><dt>Wallet budget left</dt><dd>{money(balance?.left)}</dd></div>
            <div><dt>Expected reward</dt><dd>{money(hunt.estReward)}</dd></div>
            <div><dt>Drop chance</dt><dd>{hunt.dropChance}%</dd></div>
            <div><dt>Deadline</dt><dd>{formatDate(hunt.deadline)} · {deadlineText(hunt.deadline)}</dd></div>
          </dl>

          {hunt.status === 'farming' && <p className="muted small">Finish every task to become eligible for the airdrop.</p>}

          {hunt.status === 'ready' && (
            <button type="button" className="btn primary claim-btn" onClick={handleClaim} disabled={claiming}>
              {claiming ? 'Checking eligibility…' : '🪂 Check & claim airdrop'}
            </button>
          )}

          {hunt.status === 'claimed' && (
            <div className="result-box win">
              <span>Airdrop received</span>
              <b>{money(hunt.rewardUsd)}</b>
              <span>Profit: {money(hunt.rewardUsd - hunt.spentUsd)}</span>
            </div>
          )}

          {hunt.status === 'dropped' && (
            <div className="result-box lose">
              <span>You dropped this hunt</span>
              <b>{money(-hunt.spentUsd)}</b>
              <span>Gas spent before dropping</span>
            </div>
          )}

          {hunt.status === 'no-drop' && (
            <div className="result-box lose">
              <span>Not eligible this time</span>
              <b>{money(-hunt.spentUsd)}</b>
              <span>Gas spent without a reward</span>
            </div>
          )}

          {!finished &&
            (confirmDrop ? (
              <div className="confirm-row">
                <span>Drop this hunt? Spent gas is not returned.</span>
                <button type="button" className="btn danger small" onClick={handleDrop}>Drop</button>
                <button type="button" className="btn ghost small" onClick={() => setConfirmDrop(false)}>Cancel</button>
              </div>
            ) : (
              <button type="button" className="btn danger-outline small" onClick={() => setConfirmDrop(true)}>Drop hunt</button>
            ))}
        </aside>
      </div>
    </div>
  )
}
