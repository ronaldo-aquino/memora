import { formatDayLabel, formatNumber, formatShortDate, formatWeekday, getRelativeDay, splitDuration } from './format'

const SATURDAY = new Date(2026, 9, 17, 9, 0)

describe('format', () => {
  it('formats numbers for the active language', () => {
    expect(formatNumber(1357, 'pt-BR')).toBe('1.357')
    expect(formatNumber(1357, 'en-US')).toBe('1,357')
  })

  it('formats the day label with a capital letter', () => {
    expect(formatDayLabel(SATURDAY, 'pt-BR')).toBe('Sábado, 17 de out.')
    expect(formatDayLabel(SATURDAY, 'en-US')).toBe('Saturday, Oct 17')
  })

  it('formats short weekdays without trailing dots', () => {
    expect(formatWeekday(SATURDAY, 'pt-BR')).toBe('Sáb')
    expect(formatWeekday(SATURDAY, 'en-US')).toBe('Sat')
  })

  it('formats short dates', () => {
    expect(formatShortDate(new Date(2026, 7, 28), 'en-US')).toBe('Aug 28')
    expect(formatShortDate(new Date(2026, 7, 28), 'pt-BR')).toBe('28 de ago.')
  })

  it('splits minutes into hours and minutes', () => {
    expect(splitDuration(3680)).toEqual({ hours: 61, minutes: 20 })
    expect(splitDuration(45)).toEqual({ hours: 0, minutes: 45 })
  })

  it('tells whether a date is today, yesterday or older', () => {
    expect(getRelativeDay(new Date(2026, 9, 17, 0, 5), SATURDAY)).toBe('today')
    expect(getRelativeDay(new Date(2026, 9, 16, 23, 0), SATURDAY)).toBe('yesterday')
    expect(getRelativeDay(new Date(2026, 9, 14, 7, 30), SATURDAY)).toBe('older')
  })
})
