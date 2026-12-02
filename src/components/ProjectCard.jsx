import { Link } from 'react-router-dom'
import { ChainBadge, ChanceMeter, Difficulty, WatchButton } from './ProjectBits.jsx'
import { deadlineText, money } from '../utils/format.js'
import { STAGE_LABELS } from '../api/models.js'

export default function ProjectCard({ project, chain, watched, onToggleWatch }) {
  const ended = project.status === 'ended'

  return (
    <article className={ended ? 'project-card ended' : 'project-card'}>
      <div className="project-card-top">
        <span className="project-logo" style={{ background: chain?.color }}>
          {project.ticker.slice(0, 2)}
        </span>
        <div className="project-card-title">
          <Link to={`/projects/${project.id}`} className="stretched">
            <h3>{project.name}</h3>
          </Link>
          <span className="muted small">
            {project.category} · {STAGE_LABELS[project.stage]}
          </span>
        </div>
        <WatchButton small watched={watched} onClick={() => onToggleWatch(project)} />
      </div>

      <div className="project-card-row">
        <ChainBadge chain={chain} />
        <span className={ended ? 'deadline ended' : 'deadline'}>{deadlineText(project.deadline)}</span>
      </div>

      <dl className="project-card-stats">
        <div>
          <dt>Cost</dt>
          <dd>{project.estCost ? money(project.estCost) : 'Free'}</dd>
        </div>
        <div>
          <dt>Est. reward</dt>
          <dd className="reward">{money(project.estReward)}</dd>
        </div>
        <div>
          <dt>Tasks</dt>
          <dd>{project.taskCount}</dd>
        </div>
      </dl>

      <div className="project-card-row">
        <ChanceMeter value={project.dropChance} />
        <Difficulty value={project.difficulty} />
      </div>
    </article>
  )
}
