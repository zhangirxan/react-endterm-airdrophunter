// pages around the current one + first and last, the rest becomes "…"
function getPageNumbers(page, totalPages) {
  const numbers = []
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) numbers.push(i)
    else if (numbers[numbers.length - 1] !== '…') numbers.push('…')
  }
  return numbers
}

export default function Pagination({ page, totalPages, onChange, disabled }) {
  if (totalPages <= 1) return null

  return (
    <nav className="pagination" aria-label="Pages">
      <button type="button" disabled={disabled || page === 1} onClick={() => onChange(page - 1)} aria-label="Previous page">
        ‹
      </button>

      {getPageNumbers(page, totalPages).map((number, index) =>
        number === '…' ? (
          <span key={`gap-${index}`} className="pagination-gap">…</span>
        ) : (
          <button
            key={number}
            type="button"
            className={number === page ? 'current' : ''}
            aria-current={number === page ? 'page' : undefined}
            disabled={disabled}
            onClick={() => onChange(number)}
          >
            {number}
          </button>
        )
      )}

      <button type="button" disabled={disabled || page === totalPages} onClick={() => onChange(page + 1)} aria-label="Next page">
        ›
      </button>
    </nav>
  )
}
