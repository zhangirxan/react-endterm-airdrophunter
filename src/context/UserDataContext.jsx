import { createContext, useContext, useEffect, useState } from 'react'
import { useAuth } from './AuthContext.jsx'
import { importWatchlist, subscribe } from '../services/userDataService.js'
import { readLocal, removeLocal, writeLocal } from '../services/storage.js'

// Shared personal data: wallets, hunts and the watchlist.
// Subscribed once here, so every page reads the same data without new requests.

const UserDataContext = createContext(null)
const GUEST_KEY = 'hunter-guest-watchlist'
const EMPTY = { wallets: [], hunts: [], watchlist: [] }

export function UserDataProvider({ children }) {
  const { user } = useAuth()
  const uid = user?.uid

  const [data, setData] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [guestWatchlist, setGuestWatchlist] = useState(() => readLocal(GUEST_KEY, []))

  // a guest's watchlist is kept in the browser
  useEffect(() => {
    if (!uid) writeLocal(GUEST_KEY, guestWatchlist)
  }, [uid, guestWatchlist])

  useEffect(() => {
    if (!uid) {
      setData(EMPTY)
      setLoading(false)
      return
    }

    setLoading(true)
    setError('')

    // the guest logged in: move their local watchlist into the account
    const local = readLocal(GUEST_KEY, [])
    if (local.length) {
      importWatchlist(uid, local)
        .then(() => {
          removeLocal(GUEST_KEY)
          setGuestWatchlist([])
        })
        .catch(() => {}) // the items stay local and we try again next time
    }

    const loaded = new Set()
    const handleError = (err) => {
      setError(err.code === 'permission-denied' ? 'Firestore refused access. Check the security rules.' : err.message)
      setLoading(false)
    }

    const unsubscribers = ['wallets', 'hunts', 'watchlist'].map((name) =>
      subscribe(
        uid,
        name,
        (items) => {
          setData((prev) => ({ ...prev, [name]: items }))
          loaded.add(name)
          if (loaded.size === 3) setLoading(false)
        },
        handleError
      )
    )

    return () => unsubscribers.forEach((unsubscribe) => unsubscribe())
  }, [uid])

  const value = {
    uid,
    loading,
    error,
    wallets: data.wallets,
    hunts: data.hunts,
    watchlist: uid ? data.watchlist : guestWatchlist,
    setGuestWatchlist,
  }

  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>
}

export function useUserData() {
  const context = useContext(UserDataContext)
  if (!context) throw new Error('useUserData must be used inside <UserDataProvider>')
  return context
}
