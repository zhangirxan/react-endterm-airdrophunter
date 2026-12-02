import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useChains, useProjects } from '../hooks/useProjects.js'
import useWatchlist from '../hooks/useWatchlist.js'
import ProjectCard from '../components/ProjectCard.jsx'
import { Loader } from '../components/StatusView.jsx'

// the same object every render, so useProjects doesn't see a "new" query
const ENDING_SOON = { status: 'active', sort: 'deadline', order: 'asc', limit: 4, page: 1 }

const STEPS = [
  ['1', 'Add wallets', 'Give every wallet a gas budget. Hunts spend it, so you always know where the money went.'],
  ['2', 'Pick a project', 'Search 130+ protocols without a token. Filter by network, cost, difficulty and drop chance.'],
  ['3', 'Farm the tasks', 'Swaps, bridges, mints. Each task costs real-looking gas and moves the hunt forward.'],
  ['4', 'Claim', 'When all tasks are done, check eligibility. Sometimes it pays, sometimes it doesn\'t.'],
]

export default function HomePage() {
  const { user } = useAuth()
  const { data, loading } = useProjects(ENDING_SOON)
  const { chainById } = useChains()
  const { isWatched, toggle } = useWatchlist()

  return (
    <div className="page home">
      <section className="hero">
        <div>
          <p className="eyebrow">Airdrop farming, organised</p>
          <h1>
            Stop farming airdrops
            <br />
            in a <em>spreadsheet.</em>
          </h1>
          <p className="hero-text">
            Airdrop Hunter keeps your projects, wallets, gas budgets and task progress in one place — and shows if
            the whole thing actually pays off.
          </p>
          <div className="hero-actions">
            <Link to="/projects?status=active" className="btn primary big">Browse projects</Link>
            {user ? (
              <Link to="/dashboard" className="btn ghost big">My dashboard</Link>
            ) : (
              <Link to="/signup" className="btn ghost big">Create account</Link>
            )}
          </div>
        </div>

        <div className="hero-card" aria-hidden="true">
          <div className="hero-card-row"><span>Nebula Bridge</span><b className="reward">+$420</b></div>
          <div className="hero-card-row"><span>Orbit Swap</span><span className="status-pill farming">3/5 tasks</span></div>
          <div className="hero-card-row"><span>Pixel Arena</span><span className="status-pill no-drop">No drop</span></div>
          <div className="hero-card-total"><span>Profit</span><b>$318.40</b></div>
        </div>
      </section>

      <section className="steps">
        {STEPS.map(([number, title, text]) => (
          <div key={number} className="step">
            <span className="step-number">{number}</span>
            <h3>{title}</h3>
            <p className="muted">{text}</p>
          </div>
        ))}
      </section>

      <section>
        <div className="section-head">
          <h2>Ending soon</h2>
          <Link to="/projects?status=active" className="text-link">See all →</Link>
        </div>
        {loading && !data && <Loader text="Loading projects…" />}
        {data && (
          <div className="project-grid">
            {data.items.map((project) => (
              <ProjectCard key={project.id} project={project} chain={chainById[project.chainId]} watched={isWatched(project.id)} onToggleWatch={toggle} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
