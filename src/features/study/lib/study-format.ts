const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

type DurationParts = { hours?: number; minutes?: number; seconds?: number }
type DurationFormatter = { format(duration: DurationParts): string }
type DurationFormatConstructor = new (locale: string, options: Record<string, string>) => DurationFormatter

const DurationFormat = (Intl as unknown as { DurationFormat?: DurationFormatConstructor }).DurationFormat

function unit(language: string, name: string, value: number, display: 'narrow' | 'short') {
  return new Intl.NumberFormat(language, {
    style: 'unit',
    unit: name,
    unitDisplay: display,
    maximumFractionDigits: 1,
  }).format(value)
}

export function formatInterval(from: Date, to: Date, language: string) {
  const ms = to.getTime() - from.getTime()
  if (ms < MINUTE) return `<${unit(language, 'minute', 1, 'narrow')}`
  if (ms < HOUR) return unit(language, 'minute', Math.round(ms / MINUTE), 'narrow')
  if (ms < DAY) return unit(language, 'hour', Math.round(ms / HOUR), 'narrow')
  const days = ms / DAY
  if (days < 30) return unit(language, 'day', Math.round(days), 'narrow')
  if (days < 365) return unit(language, 'month', Math.round(days / 30), 'short')
  return unit(language, 'year', Math.round((days / 365) * 10) / 10, 'short')
}

function split(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000))
  return { hours: Math.floor(total / 3600), minutes: Math.floor((total % 3600) / 60), seconds: total % 60 }
}

export function formatDuration(ms: number, language: string) {
  const { hours, minutes, seconds } = split(ms)
  const parts: DurationParts = Object.fromEntries(
    Object.entries({ hours, minutes, seconds }).filter(([, value]) => value > 0),
  )
  if (!Object.keys(parts).length) parts.seconds = 0
  if (DurationFormat) return new DurationFormat(language, { style: 'narrow' }).format(parts)
  return [hours && `${hours}h`, minutes && `${minutes}min`, (seconds || !(hours || minutes)) && `${seconds}s`]
    .filter(Boolean)
    .join(' ')
}

export function formatClock(ms: number, language: string) {
  const { hours, minutes, seconds } = split(ms)
  if (DurationFormat) {
    return new DurationFormat(language, { style: 'digital', hoursDisplay: 'auto' }).format({ hours, minutes, seconds })
  }
  const pad = (value: number) => String(value).padStart(2, '0')
  return hours ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`
}
