import { useCallback, useEffect, useRef, useState } from 'react'

// Generic data loading: { data, loading, error, reload }.
// `key` decides when to load again: the same key = no new request.
// Every request gets a number; an answer that comes back after a newer request
// was started is ignored, so a slow old response can't overwrite fresh data.
export default function useFetch(load, key) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  const lastRequest = useRef(0)
  // always call the newest `load` without making it a dependency
  const loadRef = useRef(load)
  loadRef.current = load

  useEffect(() => {
    const requestId = ++lastRequest.current
    setLoading(true)
    setError(null)

    loadRef
      .current()
      .then((result) => {
        if (requestId !== lastRequest.current) return
        setData(result)
        setLoading(false)
      })
      .catch((err) => {
        if (requestId !== lastRequest.current) return
        setData(null)
        setError(err)
        setLoading(false)
      })
  }, [key, attempt])

  // ignore answers that arrive after the component is gone
  useEffect(() => () => void (lastRequest.current += 1), [])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])

  return { data, loading, error, reload }
}
