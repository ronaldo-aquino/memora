import { getConsistency, getMasteredProgress, getTotals, getWeekTotal } from '../lib/dashboard-metrics'
import { createMockDashboardRepository } from './mock-dashboard-repository'

const NOW = new Date(2026, 9, 17, 9, 0)

describe('createMockDashboardRepository', () => {
  it('returns the prototype numbers relative to today', async () => {
    const summary = await createMockDashboardRepository({ now: () => NOW }).getSummary()

    expect(getTotals(summary.decks)).toEqual({ cardCount: 1357, dueCount: 128, deckCount: 7, dueDeckCount: 6 })
    expect(summary).toMatchObject({
      dailyGoal: 80,
      reviewedToday: 46,
      streakDays: 23,
      longestStreakDays: 31,
      totalStudyMinutes: 3680,
      weekStudyMinutes: 292,
      weeklyChangePercent: 12,
    })
    expect(summary.weeklyActivity).toHaveLength(7)
    expect(summary.weeklyActivity.at(-1)?.date.toDateString()).toBe(NOW.toDateString())
    expect(getWeekTotal(summary.weeklyActivity)).toBe(334)
    expect(summary.consistency).toHaveLength(126)
    expect(getConsistency(summary.consistency).percent).toBe(89)
    expect(summary.consistency.at(-1)?.cardsReviewed).toBe(46)
    expect(getMasteredProgress(summary.mastered)).toMatchObject({ current: 802, gain: 392 })
    expect(summary.recentSessions).toHaveLength(5)
    expect(summary.recentSessions[0].startedAt.toDateString()).toBe(NOW.toDateString())
  })
})
