import { useCallback, useMemo } from 'react'
import { useUserData } from '../context/UserDataContext.jsx'
import { removeWatchItem, saveWatchItem, updateWatchNote } from '../services/userDataService.js'

// Watchlist: in Firestore for logged in users, in localStorage for guests
export default function useWatchlist() {
  const { uid, watchlist, setGuestWatchlist } = useUserData()

  const watchedIds = useMemo(() => new Set(watchlist.map((item) => String(item.projectId))), [watchlist])

  const isWatched = useCallback((projectId) => watchedIds.has(String(projectId)), [watchedIds])

  const add = useCallback(
    (project) => {
      const item = {
        projectId: String(project.id),
        name: project.name,
        chainId: project.chainId,
        deadline: project.deadline,
        note: '',
      }
      if (uid) return saveWatchItem(uid, item)
      setGuestWatchlist((prev) => [{ ...item, createdAt: Date.now() }, ...prev])
      return Promise.resolve()
    },
    [uid, setGuestWatchlist]
  )

  const remove = useCallback(
    (projectId) => {
      if (uid) return removeWatchItem(uid, String(projectId))
      setGuestWatchlist((prev) => prev.filter((item) => item.projectId !== String(projectId)))
      return Promise.resolve()
    },
    [uid, setGuestWatchlist]
  )

  const toggle = useCallback((project) => (isWatched(project.id) ? remove(project.id) : add(project)), [isWatched, add, remove])

  const updateNote = useCallback(
    (projectId, note) => {
      if (uid) return updateWatchNote(uid, String(projectId), note.trim())
      setGuestWatchlist((prev) => prev.map((item) => (item.projectId === String(projectId) ? { ...item, note: note.trim() } : item)))
      return Promise.resolve()
    },
    [uid, setGuestWatchlist]
  )

  return { items: watchlist, isWatched, toggle, remove, updateNote }
}
