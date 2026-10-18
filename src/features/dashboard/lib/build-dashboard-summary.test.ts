import type { Deck } from '@/features/decks'
import { buildDashboardSummary, CONSISTENCY_DAYS } from './build-dashboard-summary'

const NOW = new Date(2026, 9, 18, 9, 30)

const deck = (overrides: Partial<Deck>): Deck => ({
  id: 'deck-1',
  title: 'Inglês',
  description: '',
  color: '#3346D3',
  cardCount: 0,
  dueCount: 0,
  mastery: 0,
  lastStudiedAt: null,
  ...overrides,
})

describe('buildDashboardSummary', () => {
  it('uses the real decks with their card, due and mastery counts', () => {
    const summary = buildDashboardSummary(
      [
        deck({ id: 'a', title: 'Inglês', cardCount: 12, dueCount: 5, mastery: 25 }),
        deck({ id: 'b', title: 'Espanhol' }),
      ],
      NOW,
    )

    expect(summary.decks).toEqual([
      { id: 'a', title: 'Inglês', color: '#3346D3', cardCount: 12, dueCount: 5, mastery: 25, lastStudiedAt: null },
      { id: 'b', title: 'Espanhol', color: '#3346D3', cardCount: 0, dueCount: 0, mastery: 0, lastStudiedAt: null },
    ])
  })

  it('starts the review history empty instead of inventing numbers', () => {
    const summary = buildDashboardSummary([deck({ cardCount: 3, dueCount: 3 })], NOW)

    expect(summary).toMatchObject({
      dailyGoal: 80,
      reviewedToday: 0,
      streakDays: 0,
      longestStreakDays: 0,
      totalStudyMinutes: 0,
      weekStudyMinutes: 0,
      weeklyChangePercent: 0,
      mastered: [],
      recentSessions: [],
    })
  })

  it('keeps the shape of the charts, ending today, with no reviews yet', () => {
    const summary = buildDashboardSummary([], NOW)

    expect(summary.weeklyActivity).toHaveLength(7)
    expect(summary.weeklyActivity.at(-1)?.date).toEqual(new Date(2026, 9, 18))
    expect(summary.weeklyActivity[0]?.date).toEqual(new Date(2026, 9, 12))
    expect(summary.weeklyActivity.every((day) => day.cardsReviewed === 0 && day.minutes === 0)).toBe(true)
    expect(summary.consistency).toHaveLength(CONSISTENCY_DAYS)
    expect(summary.consistency.at(-1)?.date).toEqual(new Date(2026, 9, 18))
    expect(summary.consistency.every((day) => day.cardsReviewed === 0)).toBe(true)
  })
})
