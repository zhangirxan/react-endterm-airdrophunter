import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import useFetch from './useFetch.js'
import { useApp } from '../context/AppContext.jsx'
import { getCatalogStats, getChains, getProject, getProjects } from '../services/projectsService.js'

export const FILTER_KEYS = ['chain', 'category', 'stage', 'status', 'maxDifficulty', 'maxCost', 'minChance', 'noKyc']
export const PAGE_SIZES = [6, 12, 24, 48]

const DEFAULTS = { q: '', sort: 'deadline', order: 'asc', page: '1', limit: '12' }

// Search, filters, sorting and page live in the URL (?q=swap&chain=base&page=2),
// so they survive a refresh and the back button works.
export function useProjectQuery() {
  const [searchParams, setSearchParams] = useSearchParams()

  const paramsString = searchParams.toString()
  const query = useMemo(() => {
    const params = new URLSearchParams(paramsString)
    const result = {}
    Object.keys(DEFAULTS).forEach((key) => (result[key] = params.get(key) || DEFAULTS[key]))
    FILTER_KEYS.forEach((key) => (result[key] = params.get(key) || ''))
    return result
  }, [paramsString])

  // change one value; any change except the page itself sends the user back to page 1
  const setParam = useCallback(
    (key, value, options) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value === '' || value === DEFAULTS[key]) next.delete(key)
          else next.set(key, value)
          if (key !== 'page') next.delete('page')
          return next
        },
        options
      )
    },
    [setSearchParams]
  )

  const resetFilters = useCallback(() => setSearchParams({}), [setSearchParams])

  const activeFilters = FILTER_KEYS.filter((key) => query[key]).length + (query.q ? 1 : 0)

  return { query, setParam, resetFilters, activeFilters }
}

export function useProjects(query) {
  const { refreshKey } = useApp()
  // a string key: an object would be "new" on every render
  const key = `${JSON.stringify(query)}#${refreshKey}`
  return useFetch(() => getProjects(query), key)
}

export function useProject(id) {
  const { refreshKey } = useApp()
  return useFetch(() => getProject(id), `${id}#${refreshKey}`)
}

export function useCatalogStats() {
  const { refreshKey } = useApp()
  return useFetch(() => getCatalogStats(), `stats#${refreshKey}`)
}

// chains are needed almost everywhere (names, colors), so we also return a map by id
export function useChains() {
  const { data, loading, error } = useFetch(() => getChains(), 'chains')
  const chains = useMemo(() => data || [], [data])
  const chainById = useMemo(() => Object.fromEntries(chains.map((chain) => [chain.id, chain])), [chains])
  return { chains, chainById, loading, error }
}
