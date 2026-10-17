const DAY_MS = 24 * 60 * 60 * 1000

function capitalize(text: string) {
  return text.charAt(0).toLocaleUpperCase() + text.slice(1)
}

export function formatNumber(value: number, language: string) {
  return new Intl.NumberFormat(language).format(value)
}

export function formatDayLabel(date: Date, language: string) {
  return capitalize(new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'short' }).format(date))
}

export function formatWeekday(date: Date, language: string) {
  return capitalize(new Intl.DateTimeFormat(language, { weekday: 'short' }).format(date).replace(/\.$/, ''))
}

export function formatShortDate(date: Date, language: string) {
  return new Intl.DateTimeFormat(language, { day: 'numeric', month: 'short' }).format(date)
}

export function formatTime(date: Date, language: string) {
  return new Intl.DateTimeFormat(language, { hour: 'numeric', minute: '2-digit' }).format(date)
}

export function splitDuration(totalMinutes: number) {
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60 }
}

export function getRelativeDay(date: Date, now: Date): 'today' | 'yesterday' | 'older' {
  const start = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime()
  const days = Math.round((start(now) - start(date)) / DAY_MS)
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  return 'older'
}
