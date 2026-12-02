import { useEffect, useState } from 'react'
import useDebounce from '../hooks/useDebounce.js'

// The text is local while typing; the URL (and the request) changes 400 ms after the last key
export default function SearchBar({ value, onSearch, loading }) {
  const [text, setText] = useState(value)
  const debounced = useDebounce(text, 400)

  // the URL changed from outside (back button, "Reset") -> show it in the input
  useEffect(() => {
    setText(value)
  }, [value])

  useEffect(() => {
    const clean = debounced.trim()
    if (clean !== value) onSearch(clean)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced])

  return (
    <div className="search-bar">
      <span className="search-icon" aria-hidden="true">⌕</span>
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search by name, ticker or category…"
        aria-label="Search projects"
      />
      {loading && <span className="inline-spinner" aria-label="Loading" />}
    </div>
  )
}
