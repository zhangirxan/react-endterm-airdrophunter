export function StatCard({ label, value, hint, tone }) {
  return (
    <div className={tone ? `stat-card ${tone}` : 'stat-card'}>
      <span className="stat-label">{label}</span>
      <b className="stat-value">{value}</b>
      {hint && <span className="muted small">{hint}</span>}
    </div>
  )
}

// Horizontal bars. Every row is a button when onSelect is given (filters / navigation).
export function BarList({ rows, format = (v) => v, onSelect, colorOf, labelOf = (key) => key, empty = 'No data yet' }) {
  if (!rows.length) return <p className="muted">{empty}</p>

  const max = Math.max(...rows.map((row) => row.value))

  return (
    <ul className="bar-list">
      {rows.map((row) => {
        const content = (
          <>
            <span className="bar-label">{labelOf(row.key)}</span>
            <span className="bar-track">
              <span style={{ width: `${(row.value / max) * 100}%`, background: colorOf?.(row.key) }} />
            </span>
            <span className="bar-value">{format(row.value)}</span>
          </>
        )
        return (
          <li key={row.key}>
            {onSelect ? (
              <button type="button" className="bar-row" onClick={() => onSelect(row.key)}>{content}</button>
            ) : (
              <div className="bar-row">{content}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
