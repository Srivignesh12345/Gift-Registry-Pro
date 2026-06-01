// 'YYYY-MM-DD' or 'YYYY-MM-DDTHH:MM' → 'DD/MM/YYYY'
export function fmtDate(dateStr) {
  if (!dateStr) return '—'
  const d = dateStr.split('T')[0]
  const [y, m, day] = d.split('-')
  if (!y || !m || !day) return '—'
  return `${day}/${m}/${y}`
}

// 'HH:MM' (24h) → '12:30 PM'
export function fmtTime(timeStr) {
  if (!timeStr) return ''
  const [hh, mm] = timeStr.split(':')
  const h24 = parseInt(hh)
  const period = h24 >= 12 ? 'PM' : 'AM'
  const h12 = h24 === 0 ? 12 : h24 > 12 ? h24 - 12 : h24
  return `${String(h12).padStart(2, '0')}:${mm} ${period}`
}
