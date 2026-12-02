import { Link, useNavigate } from 'react-router-dom'
import useDashboard from '../hooks/useDashboard.js'
import { useCatalogStats, useChains } from '../hooks/useProjects.js'
import { BarList, StatCard } from '../components/Stats.jsx'
import { ErrorState, Loader } from '../components/StatusView.jsx'
import { HUNT_STATUS_LABELS } from '../api/models.js'
import { money } from '../utils/format.js'

const toRows = (object) =>
  Object.entries(object || {})
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => b.value - a.value)

export default function DashboardPage() {
  const { loading, totals, spentByChain, huntsByStatus, earnedByCategory, biggestDrop } = useDashboard()
  const { chainById } = useChains()
  const catalog = useCatalogStats()
  const navigate = useNavigate()

  const chainName = (id) => chainById[id]?.name || id
  const chainColor = (id) => chainById[id]?.color

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Dashboard</h1>
          <p className="muted">Your farming results, calculated from your hunts and wallets. Click a bar to see the records.</p>
        </div>
      </header>

      {loading ? (
        <Loader text="Calculating…" />
      ) : (
        <>
          <section className="stat-grid">
            <StatCard label="Gas spent" value={money(totals.spent)} hint={`${money(totals.budgetLeft)} budget left in ${totals.wallets} wallets`} />
            <StatCard label="Airdrops earned" value={money(totals.earned)} tone="good" />
            <StatCard label="Profit" value={money(totals.profit)} hint={`ROI ${totals.roi}%`} tone={totals.profit >= 0 ? 'good' : 'bad'} />
            <StatCard label="Success rate" value={`${totals.successRate}%`} hint="finished hunts that paid" />
            <StatCard label="Active hunts" value={totals.active} hint={biggestDrop ? `best drop: ${biggestDrop.projectName}` : 'no drops yet'} />
          </section>

          <div className="dash-grid">
            <section className="card">
              <h2>Hunts by status</h2>
              <BarList
                rows={huntsByStatus}
                labelOf={(key) => HUNT_STATUS_LABELS[key]}
                onSelect={(status) => navigate(`/hunts?status=${status}`)}
                empty="Start a hunt to see it here."
              />
            </section>

            <section className="card">
              <h2>Gas spent by network</h2>
              <BarList
                rows={spentByChain}
                labelOf={chainName}
                colorOf={chainColor}
                format={money}
                onSelect={(chain) => navigate(`/hunts?chain=${chain}`)}
                empty="Complete a task to see your gas spending."
              />
            </section>

            <section className="card">
              <h2>Earned by category</h2>
              <BarList rows={earnedByCategory} format={money} empty="No airdrops claimed yet." />
            </section>
          </div>
        </>
      )}

      <h2 className="section-title">Catalog right now</h2>
      {catalog.loading && <Loader text="Loading catalog stats…" />}
      {catalog.error && <ErrorState message={catalog.error.message} onRetry={catalog.reload} />}
      {catalog.data && (
        <>
          <section className="stat-grid">
            <StatCard label="Projects tracked" value={catalog.data.total} />
            <StatCard label="Active campaigns" value={catalog.data.active} />
            <StatCard label="Ending in 30 days" value={catalog.data.endingSoon} tone="warn" />
            <StatCard label="Free to farm" value={catalog.data.freeToFarm} hint="testnets, no gas" />
          </section>
          <div className="dash-grid">
            <section className="card">
              <h2>Active projects by category</h2>
              <BarList rows={toRows(catalog.data.byCategory)} onSelect={(category) => navigate(`/projects?status=active&category=${category}`)} />
            </section>
            <section className="card">
              <h2>Active projects by network</h2>
              <BarList
                rows={toRows(catalog.data.byChain)}
                labelOf={chainName}
                colorOf={chainColor}
                onSelect={(chain) => navigate(`/projects?status=active&chain=${chain}`)}
              />
            </section>
          </div>
        </>
      )}

      <p className="muted small">
        Numbers look empty? <Link to="/wallets" className="text-link">Add a wallet</Link> and start a hunt.
      </p>
    </div>
  )
}
