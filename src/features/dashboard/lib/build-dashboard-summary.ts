import type { Deck } from '@/features/decks'
import { DEFAULT_PREFERENCES } from '@/features/settings'
import type { DashboardSummary } from '../api/dashboard-repository'

export const WEEK_DAYS = 7
export const CONSISTENCY_DAYS = 126

function daysBefore(now: Date, days: number) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() - days)
}

function lastDays(now: Date, count: number) {
  return Array.from({ length: count }, (_, index) => daysBefore(now, count - 1 - index))
}

export function buildDashboardSummary(decks: Deck[], now: Date): DashboardSummary {
  return {
    dailyGoal: DEFAULT_PREFERENCES.dailyGoal,
    reviewedToday: 0,
    streakDays: 0,
    longestStreakDays: 0,
    totalStudyMinutes: 0,
    weekStudyMinutes: 0,
    weeklyChangePercent: 0,
    decks: decks.map(({ id, title, color, cardCount, dueCount, mastery, lastStudiedAt }) => ({
      id,
      title,
      color,
      cardCount,
      dueCount,
      mastery,
      lastStudiedAt,
    })),
    weeklyActivity: lastDays(now, WEEK_DAYS).map((date) => ({ date, cardsReviewed: 0, minutes: 0 })),
    consistency: lastDays(now, CONSISTENCY_DAYS).map((date) => ({ date, cardsReviewed: 0 })),
    mastered: [],
    recentSessions: [],
  }
}
