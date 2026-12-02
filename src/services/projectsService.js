import { request } from '../api/server.js'

// Small in-memory cache: the same query within a minute is not sent again.
// The promise itself is stored, so two components asking at the same time share one request.
const cache = new Map()
const TTL = 60 * 1000

function cached(key, load) {
  const saved = cache.get(key)
  if (saved && Date.now() - saved.time < TTL) return saved.promise

  const promise = load().catch((error) => {
    cache.delete(key) // don't remember errors
    throw error
  })
  cache.set(key, { promise, time: Date.now() })
  return promise
}

// called when the connection comes back, so the next request gets fresh data
export function clearProjectsCache() {
  cache.clear()
}

// the order of keys must not matter: {a, b} and {b, a} are the same query
function queryKey(query) {
  return Object.keys(query)
    .filter((key) => query[key] !== '' && query[key] !== undefined)
    .sort()
    .map((key) => `${key}=${query[key]}`)
    .join('&')
}

export function getProjects(query) {
  return cached(`projects?${queryKey(query)}`, () => request('/projects', query))
}

export function getProject(id) {
  return cached(`project/${id}`, () => request(`/projects/${id}`))
}

export function getChains() {
  return cached('chains', () => request('/chains'))
}

export function getCatalogStats() {
  return cached('stats', () => request('/stats'))
}
