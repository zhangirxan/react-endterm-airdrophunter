import { PAGE_SIZES, useChains, useProjectQuery, useProjects } from '../hooks/useProjects.js'
import useWatchlist from '../hooks/useWatchlist.js'
import SearchBar from '../components/SearchBar.jsx'
import Filters from '../components/Filters.jsx'
import Pagination from '../components/Pagination.jsx'
import ProjectCard from '../components/ProjectCard.jsx'
import { EmptyState, Loader, RequestError } from '../components/StatusView.jsx'

const SORTS = [
  ['deadline', 'Deadline'],
  ['estReward', 'Reward'],
  ['estCost', 'Cost'],
  ['dropChance', 'Drop chance'],
  ['fundingM', 'Funding'],
  ['name', 'Name'],
]

export default function ProjectsPage() {
  const { query, setParam, resetFilters, activeFilters } = useProjectQuery()
  const { data, loading, error, reload } = useProjects(query)
  const { chains, chainById } = useChains()
  const { isWatched, toggle } = useWatchlist()

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Projects</h1>
          <p className="muted">Protocols without a token yet. Pick one, put a wallet on it and farm the airdrop.</p>
        </div>
      </header>

      <section className="toolbar">
        <SearchBar value={query.q} onSearch={(text) => setParam('q', text, { replace: true })} loading={loading && Boolean(data)} />
        <Filters query={query} chains={chains} setParam={setParam} />

        <div className="toolbar-bottom">
          <div className="sort">
            <label className="field-inline">
              <span>Sort by</span>
              <select value={query.sort} onChange={(e) => setParam('sort', e.target.value)}>
                {SORTS.map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="btn ghost order-btn"
              onClick={() => setParam('order', query.order === 'asc' ? 'desc' : 'asc')}
              aria-label={query.order === 'asc' ? 'Ascending, switch to descending' : 'Descending, switch to ascending'}
            >
              {query.order === 'asc' ? '↑ Asc' : '↓ Desc'}
            </button>
          </div>

          <label className="field-inline page-size">
            <span>Per page</span>
            <select value={query.limit} onChange={(e) => setParam('limit', e.target.value)}>
              {PAGE_SIZES.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </select>
          </label>

          {activeFilters > 0 && (
            <button type="button" className="btn ghost" onClick={resetFilters}>
              Reset ({activeFilters})
            </button>
          )}
        </div>
      </section>

      {data && <p className="results-count">{data.total} projects found</p>}

      {loading && !data && <Loader text="Loading projects…" />}
      {error && <RequestError error={error} onRetry={reload} />}

      {data && data.items.length === 0 && (
        <EmptyState title="Nothing found" text="Try another search or remove some filters.">
          <button type="button" className="btn primary" onClick={resetFilters}>Reset filters</button>
        </EmptyState>
      )}

      {data && data.items.length > 0 && (
        <>
          <div className={loading ? 'project-grid is-loading' : 'project-grid'}>
            {data.items.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                chain={chainById[project.chainId]}
                watched={isWatched(project.id)}
                onToggleWatch={toggle}
              />
            ))}
          </div>
          <Pagination page={data.page} totalPages={data.pages} onChange={(page) => setParam('page', String(page))} disabled={loading} />
        </>
      )}
    </div>
  )
}
