export function money(value) {
  const number = Number(value) || 0
  return number.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: number % 1 === 0 ? 0 : 2,
  })
}

export function formatDate(value) {
  if (!value) return '—'
  // Firestore timestamps have toDate(), API dates are strings
  const date = typeof value.toDate === 'function' ? value.toDate() : new Date(value)
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function daysLeft(deadline) {
  const ms = new Date(deadline).setHours(23, 59, 59) - Date.now()
  return Math.ceil(ms / (24 * 60 * 60 * 1000))
}

export function deadlineText(deadline) {
  const days = daysLeft(deadline)
  if (days < 0) return 'Ended'
  if (days === 0) return 'Ends today'
  if (days === 1) return '1 day left'
  return `${days} days left`
}

export function shortAddress(address) {
  return address ? `${address.slice(0, 6)}…${address.slice(-4)}` : ''
}

export function compactNumber(value) {
  return Intl.NumberFormat('en', { notation: 'compact' }).format(value)
}
