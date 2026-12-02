import { Link } from 'react-router-dom'
import { ChainBadge, ProgressBar } from './ProjectBits.jsx'
import { getProgress } from '../services/huntLogic.js'
import { HUNT_STATUS_LABELS } from '../api/models.js'
import { deadlineText, money } from '../utils/format.js'

export default function HuntCard({ hunt, chain }) {
  const progress = getProgress(hunt)

  return (
    <Link to={`/hunts/${hunt.id}`} className="card hunt-card">
      <div className="hunt-card-head">
        <div>
          <h3>{hunt.projectName}</h3>
          <span className="muted small">with {hunt.walletLabel}</span>
        </div>
        <span className={`status-pill ${hunt.status}`}>{HUNT_STATUS_LABELS[hunt.status]}</span>
      </div>

      <ProgressBar percent={progress.percent} label="Tasks done" />
      <div className="hunt-card-row">
        <span className="muted small">{progress.done}/{progress.total} tasks</span>
        <ChainBadge chain={chain} />
      </div>

      <div className="hunt-card-row">
        <span>Spent <b>{money(hunt.spentUsd)}</b></span>
        {hunt.status === 'claimed' && <span className="reward">+{money(hunt.rewardUsd)}</span>}
        {hunt.status === 'no-drop' && <span className="muted">no reward</span>}
        {(hunt.status === 'farming' || hunt.status === 'ready') && <span className="muted small">{deadlineText(hunt.deadline)}</span>}
      </div>
    </Link>
  )
}
