import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext.jsx'

// really ask the server, the service worker must not answer from its cache
async function checkConnection() {
  try {
    const response = await fetch(`./manifest.json?ping=${Date.now()}`, { cache: 'no-store' })
    return response.ok
  } catch {
    return false
  }
}

export default function OfflinePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { online } = useApp()
  const [checking, setChecking] = useState(false)
  const [message, setMessage] = useState('')

  // the page the user tried to open
  const from = location.state?.from
  const backTo = from ? from.pathname + from.search : '/'

  async function retry() {
    setChecking(true)
    setMessage('')
    const ok = await checkConnection()
    setChecking(false)
    if (ok) navigate(backTo, { replace: true })
    else setMessage('Still no connection. Try again in a moment.')
  }

  // the network came back -> return to that page automatically
  useEffect(() => {
    if (!online || !from) return
    let cancelled = false
    checkConnection().then((ok) => {
      if (ok && !cancelled) navigate(backTo, { replace: true })
    })
    return () => {
      cancelled = true
    }
  }, [online, from, backTo, navigate])

  return (
    <div className="offline-page">
      <div className="offline-card">
        <span className="offline-icon" aria-hidden="true">📡</span>
        <h1>You are offline</h1>
        <p className="muted">
          This page needs data that was not saved on your device yet. Projects you opened before, your wallets and
          your hunts still work.
        </p>

        <button type="button" className="btn primary" onClick={retry} disabled={checking}>
          {checking ? 'Checking connection…' : 'Retry connection'}
        </button>
        {message && <p className="offline-message">{message}</p>}

        <div className="offline-links">
          <Link to="/projects">Saved projects</Link>
          <Link to="/hunts">My hunts</Link>
          <Link to="/">Home</Link>
        </div>
      </div>
    </div>
  )
}
