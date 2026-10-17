import type { DashboardRepository, DashboardSummary } from './dashboard-repository'

type Options = {
  now?: () => Date
}

const DAY_MS = 24 * 60 * 60 * 1000

const DECKS = [
  {
    id: 'es',
    title: 'Espanhol — Vocabulário essencial',
    color: '#3346D3',
    cards: 420,
    due: 38,
    mastery: 62,
    lastDays: 0,
  },
  {
    id: 'anat',
    title: 'Anatomia humana: sistema esquelético',
    color: '#0F7B6C',
    cards: 186,
    due: 24,
    mastery: 48,
    lastDays: 1,
  },
  { id: 'js', title: 'Fundamentos de JavaScript', color: '#9A5508', cards: 142, due: 12, mastery: 81, lastDays: 2 },
  { id: 'chem', title: 'Química orgânica: reações', color: '#B23A62', cards: 88, due: 31, mastery: 29, lastDays: 9 },
  { id: 'aws', title: 'AWS Solutions Architect', color: '#6B46C1', cards: 260, due: 17, mastery: 55, lastDays: 5 },
  { id: 'geo', title: 'Capitais do mundo', color: '#24689A', cards: 197, due: 0, mastery: 94, lastDays: 3 },
  { id: 'music', title: 'Teoria musical básica', color: '#5B6B2F', cards: 64, due: 6, mastery: 70, lastDays: 14 },
]

const WEEK = [
  { cards: 34, minutes: 12 },
  { cards: 18, minutes: 7 },
  { cards: 62, minutes: 21 },
  { cards: 55, minutes: 18 },
  { cards: 71, minutes: 24 },
  { cards: 48, minutes: 16 },
  { cards: 46, minutes: 15 },
]

const REVIEWED_TODAY = 46

const MASTERED = [410, 468, 515, 560, 622, 688, 741, 802]

const SESSIONS = [
  { deck: 'es', daysAgo: 0, hour: 8, minute: 42, cards: 46, accuracy: 91, minutes: 15 },
  { deck: 'anat', daysAgo: 1, hour: 21, minute: 15, cards: 32, accuracy: 78, minutes: 12 },
  { deck: 'js', daysAgo: 3, hour: 7, minute: 30, cards: 28, accuracy: 93, minutes: 9 },
  { deck: 'geo', daysAgo: 4, hour: 18, minute: 5, cards: 40, accuracy: 97, minutes: 8 },
  { deck: 'aws', daysAgo: 6, hour: 10, minute: 20, cards: 35, accuracy: 71, minutes: 16 },
]

const CONSISTENCY_DAYS = 126
const SKIPPED_DAYS = new Set([3, 9, 12, 20, 27, 31, 40, 46, 55, 61, 70, 84, 97, 110])
const CARDS_BY_INTENSITY = [10, 26, 44, 70]

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function daysBefore(date: Date, days: number, hour = 0, minute = 0) {
  const day = new Date(startOfDay(date).getTime() - days * DAY_MS)
  day.setHours(hour, minute)
  return day
}

function cardsReviewedOn(index: number) {
  if (SKIPPED_DAYS.has(index)) return 0
  const intensity = (index * 7 + Math.floor(index / 7) * 3) % 4
  const boosted = index > 90 ? Math.min(3, intensity + 1) : intensity
  return CARDS_BY_INTENSITY[boosted] + ((index * 7) % 12)
}

function buildSummary(now: Date): DashboardSummary {
  const titleOf = (id: string) => DECKS.find((deck) => deck.id === id)?.title ?? id

  return {
    dailyGoal: 80,
    reviewedToday: REVIEWED_TODAY,
    streakDays: 23,
    longestStreakDays: 31,
    totalStudyMinutes: 3680,
    weekStudyMinutes: 292,
    weeklyChangePercent: 12,
    decks: DECKS.map((deck) => ({
      id: deck.id,
      title: deck.title,
      color: deck.color,
      cardCount: deck.cards,
      dueCount: deck.due,
      mastery: deck.mastery,
      lastStudiedAt: daysBefore(now, deck.lastDays, 8),
    })),
    weeklyActivity: WEEK.map((day, index) => ({
      date: daysBefore(now, WEEK.length - 1 - index),
      cardsReviewed: day.cards,
      minutes: day.minutes,
    })),
    consistency: Array.from({ length: CONSISTENCY_DAYS }, (_, index) => ({
      date: daysBefore(now, CONSISTENCY_DAYS - 1 - index),
      cardsReviewed: index === CONSISTENCY_DAYS - 1 ? REVIEWED_TODAY : cardsReviewedOn(index),
    })),
    mastered: MASTERED.map((mastered, index) => ({
      weekStart: daysBefore(now, (MASTERED.length - 1 - index) * 7),
      mastered,
    })),
    recentSessions: SESSIONS.map((session, index) => ({
      id: `session-${index + 1}`,
      deckTitle: titleOf(session.deck),
      startedAt: daysBefore(now, session.daysAgo, session.hour, session.minute),
      cards: session.cards,
      accuracy: session.accuracy,
      minutes: session.minutes,
    })),
  }
}

export function createMockDashboardRepository({ now = () => new Date() }: Options = {}): DashboardRepository {
  return {
    async getSummary() {
      return buildSummary(now())
    },
  }
}
