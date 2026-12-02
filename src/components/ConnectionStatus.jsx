import { useApp } from '../context/AppContext.jsx'

export default function ConnectionStatus() {
  const { online } = useApp()

  return (
    <span className={online ? 'connection online' : 'connection offline'} role="status">
      <span className="connection-dot" />
      {online ? 'Online' : 'Offline'}
    </span>
  )
}
