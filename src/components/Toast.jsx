import { useApp } from '../context/AppContext.jsx'

export default function Toast() {
  const { toast, closeToast } = useApp()
  if (!toast) return null

  return (
    <div key={toast.id} className={`toast ${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}>
      <span>{toast.text}</span>
      <button type="button" onClick={closeToast} aria-label="Close">×</button>
    </div>
  )
}
