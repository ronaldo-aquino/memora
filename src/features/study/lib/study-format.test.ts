import { formatClock, formatDuration, formatInterval } from './study-format'

const NOW = new Date(2026, 9, 17, 9, 0)
const after = (ms: number) => new Date(NOW.getTime() + ms)
const MINUTE = 60 * 1000
const DAY = 24 * 60 * MINUTE

describe('formatInterval', () => {
  it.each([
    [30 * 1000, '<1 min', '<1m'],
    [10 * MINUTE, '10 min', '10m'],
    [12 * 60 * MINUTE, '12 h', '12h'],
    [4 * DAY, '4 dias', '4d'],
    [60 * DAY, '2 meses', '2 mths'],
    [400 * DAY, '1,1 ano', '1.1 yrs'],
  ])('formats %ims as %s / %s', (ms, pt, en) => {
    expect(formatInterval(NOW, after(ms), 'pt-BR')).toBe(pt)
    expect(formatInterval(NOW, after(ms), 'en-US')).toBe(en)
  })
})

describe('formatDuration', () => {
  it('formats a duration for the active language', () => {
    expect(formatDuration(402_000, 'pt-BR')).toBe('6 min 42 s')
    expect(formatDuration(402_000, 'en-US')).toBe('6m 42s')
    expect(formatDuration(34_000, 'pt-BR')).toBe('34 s')
  })
})

describe('formatClock', () => {
  it('shows minutes and seconds, adding hours when needed', () => {
    expect(formatClock(111_000, 'pt-BR')).toBe('01:51')
    expect(formatClock(3_723_000, 'en-US')).toBe('1:02:03')
  })
})
