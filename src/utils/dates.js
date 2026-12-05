const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// Formats the backend's DateOnly ("YYYY-MM-DD") without timezone shifts.
export function formatMonth(value) {
  if (typeof value !== 'string' || !value) return ''
  const [year, month] = value.split('-')
  if (!/^\d{4}$/.test(year)) return value
  const index = Number(month) - 1
  return MONTHS[index] ? `${MONTHS[index]} ${year}` : year
}
