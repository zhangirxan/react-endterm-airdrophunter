import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { clearProjectsCache } from '../services/projectsService.js'

// App-wide UI state: online/offline, "new version available" and the toast message.

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [online, setOnline] = useState(navigator.onLine)
  const [updateReady, setUpdateReady] = useState(false)
  const [toast, setToast] = useState(null)
  // bumps after the connection comes back, pages reload their data when it changes
  const [refreshKey, setRefreshKey] = useState(0)
  const wasOnline = useRef(navigator.onLine)

  useEffect(() => {
    const goOnline = () => setOnline(true)
    const goOffline = () => setOnline(false)
    const showUpdate = () => setUpdateReady(true)
    window.addEventListener('online', goOnline)
    window.addEventListener('offline', goOffline)
    window.addEventListener('app-update-ready', showUpdate)
    return () => {
      window.removeEventListener('online', goOnline)
      window.removeEventListener('offline', goOffline)
      window.removeEventListener('app-update-ready', showUpdate)
    }
  }, [])

  // offline -> online: forget cached answers and load everything again
  useEffect(() => {
    if (online && !wasOnline.current) {
      clearProjectsCache()
      setRefreshKey((key) => key + 1)
    }
    wasOnline.current = online
  }, [online])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 4000)
    return () => clearTimeout(timer)
  }, [toast])

  // type: 'success' | 'error'
  const notify = useCallback((text, type = 'success') => setToast({ text, type, id: Date.now() }), [])
  const closeToast = useCallback(() => setToast(null), [])

  return (
    <AppContext.Provider value={{ online, updateReady, refreshKey, toast, notify, closeToast }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside <AppProvider>')
  return context
}
