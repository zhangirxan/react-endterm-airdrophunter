// Small pieces shown on project cards and the details page

export function ChainBadge({ chain }) {
  if (!chain) return null
  return (
    <span className="chain-badge">
      <span className="chain-dot" style={{ background: chain.color }} />
      {chain.name}
    </span>
  )
}

export function Difficulty({ value }) {
  return (
    <span className="difficulty" title={`Difficulty ${value} of 5`} aria-label={`Difficulty ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= value ? 'on' : ''} />
      ))}
    </span>
  )
}

export function ChanceMeter({ value }) {
  const level = value >= 65 ? 'high' : value >= 40 ? 'mid' : 'low'
  return (
    <span className={`chance ${level}`}>
      <span className="chance-track">
        <span style={{ width: `${value}%` }} />
      </span>
      {value}%
    </span>
  )
}

export function WatchButton({ watched, onClick, small }) {
  return (
    <button
      type="button"
      className={`watch-btn${watched ? ' on' : ''}${small ? ' small' : ''}`}
      onClick={onClick}
      aria-pressed={watched}
      aria-label={watched ? 'Remove from watchlist' : 'Add to watchlist'}
      title={watched ? 'Remove from watchlist' : 'Add to watchlist'}
    >
      {watched ? '★' : '☆'}
      {!small && <span>{watched ? 'Watching' : 'Watch'}</span>}
    </button>
  )
}

export function ProgressBar({ percent, label }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${percent}%` }} />
    </div>
  )
}
