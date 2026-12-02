// The only place that touches localStorage.
// Private mode or a full disk can make localStorage throw, so every call is wrapped.

export function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // not critical: guest data simply won't survive a reload
  }
}

export function removeLocal(key) {
  try {
    localStorage.removeItem(key)
  } catch {
    // ignore
  }
}
