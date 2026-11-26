export function formatTime(time) {
  if (typeof time !== 'string' || !time.trim()) return ''

  const [clock, ...periodParts] = time.trim().split(/\s+/)
  const [hours, minutes] = clock.split(':')

  if (!hours || !minutes) return time.trim()

  const period = periodParts.join(' ').toLowerCase()
  return `${hours}:${minutes}${period ? ` ${period}` : ''}`
}