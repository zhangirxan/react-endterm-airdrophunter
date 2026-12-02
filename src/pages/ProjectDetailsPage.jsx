import { Link, useParams } from 'react-router-dom'
import { useChains, useProject } from '../hooks/useProjects.js'
import useWatchlist from '../hooks/useWatchlist.js'
import { ChainBadge, ChanceMeter, Difficulty, WatchButton } from '../components/ProjectBits.jsx'
import StartHuntPanel from '../components/StartHuntPanel.jsx'
import { ErrorState, Loader, RequestError } from '../components/StatusView.jsx'
import { STAGE_LABELS } from '../api/models.js'
import { compactNumber, deadlineText, formatDate, money } from '../utils/format.js'

export default function ProjectDetailsPage() {
  const { id } = useParams()
  const { data: project, loading, error, reload } = useProject(id)
  const { chainById } = useChains()
  const { isWatched, toggle } = useWatchlist()

  if (loading) return <Loader text="Loading project…" />

  if (error?.status === 404) {
    return (
      <ErrorState title="Project not found" message={error.message}>
        <Link to="/projects" className="btn primary">Back to projects</Link>
      </ErrorState>
    )
  }
  if (error) return <RequestError error={error} onRetry={reload} />

  const chain = chainById[project.chainId]
  const ended = project.status === 'ended'

  const facts = [
    ['Network', <ChainBadge key="c" chain={chain} />],
    ['Category', project.category],
    ['Stage', STAGE_LABELS[project.stage]],
    ['Deadline', `${formatDate(project.deadline)} · ${deadlineText(project.deadline)}`],
    ['Campaign started', formatDate(project.startedAt)],
    ['Estimated cost', project.estCost ? money(project.estCost) : 'Free (testnet)'],
    ['Estimated reward', money(project.estReward)],
    ['Drop chance', <ChanceMeter key="d" value={project.dropChance} />],
    ['Difficulty', <Difficulty key="f" value={project.difficulty} />],
    ['Funding raised', project.fundingM ? `$${project.fundingM}M` : 'Not disclosed'],
    ['Followers', compactNumber(project.followers)],
    ['KYC', project.kycRequired ? 'Required' : 'Not required'],
  ]

  return (
    <div className="page">
      <Link to="/projects" className="back-link">← All projects</Link>

      <header className="details-head">
        <span className="project-logo big" style={{ background: chain?.color }}>{project.ticker.slice(0, 2)}</span>
        <div>
          <h1>
            {project.name} <span className="ticker">${project.ticker}</span>
          </h1>
          <p className="muted">{project.description}</p>
        </div>
        <WatchButton watched={isWatched(project.id)} onClick={() => toggle(project)} />
      </header>

      {ended && <p className="auth-warning">This campaign ended on {formatDate(project.deadline)}.</p>}

      <div className="details-layout">
        <div className="details-main">
          <section className="card">
            <h2>Key facts</h2>
            <dl className="facts">
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="card">
            <h2>Tasks ({project.tasks.length})</h2>
            <ol className="task-list">
              {project.tasks.map((task) => (
                <li key={task.id}>
                  <span>{task.title}</span>
                  <span className="muted small">
                    {task.txCount} tx · {task.costUsd ? money(task.costUsd) : 'free'}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="card">
            <h2>Backers</h2>
            {project.backers.length ? (
              <ul className="chips">
                {project.backers.map((backer) => <li key={backer}>{backer}</li>)}
              </ul>
            ) : (
              <p className="muted">No known investors — riskier, but less competition.</p>
            )}
            <p className="muted small website">Website: {project.website} (fictional)</p>
          </section>
        </div>

        <StartHuntPanel project={project} />
      </div>
    </div>
  )
}
