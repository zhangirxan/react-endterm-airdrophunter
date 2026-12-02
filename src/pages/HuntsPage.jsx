import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import useHunts from '../hooks/useHunts.js'
import { useChains } from '../hooks/useProjects.js'
import HuntCard from '../components/HuntCard.jsx'
import { EmptyState, ErrorState, Loader } from '../components/StatusView.jsx'
import { HUNT_STATUS_LABELS } from '../api/models.js'

const TABS = ['all', 'farming', 'ready', 'claimed', 'no-drop', 'dropped']

export default function HuntsPage() {
  const { hunts, loading, error } = useHunts()
  const { chainById } = useChains()
  const [searchParams, setSearchParams] = useSearchParams()
  // the dashboard links here with ?status=... or ?chain=...
  const status = searchParams.get('status') || 'all'
  const chain = searchParams.get('chain') || ''

  const counts = useMemo(() => {
    const result = { all: hunts.length }
    hunts.forEach((hunt) => (result[hunt.status] = (result[hunt.status] || 0) + 1))
    return result
  }, [hunts])

  const visible = hunts.filter((hunt) => (status === 'all' || hunt.status === status) && (!chain || hunt.chainId === chain))

  function selectTab(tab) {
    const next = new URLSearchParams(searchParams)
    if (tab === 'all') next.delete('status')
    else next.set('status', tab)
    setSearchParams(next)
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>My hunts</h1>
          <p className="muted">Every hunt is one wallet farming one project.</p>
        </div>
        <Link to="/projects?status=active" className="btn primary">Find a project</Link>
      </header>

      <div className="tabs" role="tablist">
        {TABS.map((tab) => (
          <button key={tab} type="button" role="tab" aria-selected={status === tab} className={status === tab ? 'tab active' : 'tab'} onClick={() => selectTab(tab)}>
            {tab === 'all' ? 'All' : HUNT_STATUS_LABELS[tab]} <span>{counts[tab] || 0}</span>
          </button>
        ))}
      </div>

      {chain && (
        <p className="filter-note">
          Network: <b>{chainById[chain]?.name || chain}</b>{' '}
          <button type="button" className="link-btn" onClick={() => { const next = new URLSearchParams(searchParams); next.delete('chain'); setSearchParams(next) }}>
            clear
          </button>
        </p>
      )}

      {loading && <Loader text="Loading hunts…" />}
      {error && <ErrorState message={error} />}

      {!loading && !error && visible.length === 0 && (
        <EmptyState
          title={hunts.length ? 'No hunts here' : 'No hunts yet'}
          text={hunts.length ? 'Try another tab.' : 'Open any active project and press "Start hunt".'}
        />
      )}

      <div className="hunt-grid">
        {visible.map((hunt) => (
          <HuntCard key={hunt.id} hunt={hunt} chain={chainById[hunt.chainId]} />
        ))}
      </div>
    </div>
  )
}
