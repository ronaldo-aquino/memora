import { needsAttention } from '@/features/decks'
import { daysSince } from '@/lib/dates'
import type { DeckSummary, MasteredPoint } from '../api/dashboard-repository'

export type ConsistencyLevel = 0 | 1 | 2 | 3 | 4

export type Greeting = 'morning' | 'afternoon' | 'evening'

export type AttentionReason =
  | { type: 'overdue'; count: number }
  | { type: 'notStudiedDays'; count: number }
  | { type: 'notStudiedWeeks'; count: number }
  | { type: 'lastStudied'; days: number }
  | { type: 'lowMastery'; percent: number }

export type AttentionDeck = {
  deck: DeckSummary
  reasons: AttentionReason[]
}

const SECONDS_PER_CARD = 8
const LOW_MASTERY = 35
const STALE_DAYS = 7
const ATTENTION_LIMIT = 3
const LEVEL_THRESHOLDS = [24, 42, 64]

export function getGreeting(hour: number): Greeting {
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  return 'evening'
}

export function getTotals(decks: DeckSummary[]) {
  return {
    cardCount: decks.reduce((sum, deck) => sum + deck.cardCount, 0),
    dueCount: decks.reduce((sum, deck) => sum + deck.dueCount, 0),
    deckCount: decks.length,
    dueDeckCount: decks.filter((deck) => deck.dueCount > 0).length,
  }
}

export function estimateReviewMinutes(dueCount: number) {
  return Math.max(1, Math.round((dueCount * SECONDS_PER_CARD) / 60))
}

export function getGoalPercent(reviewed: number, goal: number) {
  return Math.min(100, Math.round((reviewed / goal) * 100))
}

export function getNextDeck(decks: DeckSummary[]) {
  const due = decks.filter((deck) => deck.dueCount > 0)
  return due.length ? due.reduce((top, deck) => (deck.dueCount > top.dueCount ? deck : top)) : null
}

export function getRecentDecks(decks: DeckSummary[], limit: number) {
  const time = (deck: DeckSummary) => deck.lastStudiedAt?.getTime() ?? -Infinity
  return [...decks].sort((a, b) => time(b) - time(a)).slice(0, limit)
}

function attentionReasons(deck: DeckSummary, days: number): AttentionReason[] {
  const reasons: AttentionReason[] = []
  if (deck.dueCount > 0) reasons.push({ type: 'overdue', count: deck.dueCount })
  if (days >= 2 * STALE_DAYS) reasons.push({ type: 'notStudiedWeeks', count: Math.floor(days / STALE_DAYS) })
  else if (days >= STALE_DAYS) reasons.push({ type: 'notStudiedDays', count: days })
  else if (days >= 1) reasons.push({ type: 'lastStudied', days })
  if (deck.mastery < LOW_MASTERY) reasons.push({ type: 'lowMastery', percent: deck.mastery })
  return reasons
}

export function getAttentionDecks(decks: DeckSummary[], now: Date): AttentionDeck[] {
  return decks
    .filter((deck) => needsAttention(deck, now))
    .map((deck) => ({ deck, days: daysSince(deck.lastStudiedAt as Date, now) }))
    .map(({ deck, days }) => ({
      deck,
      reasons: attentionReasons(deck, days),
      score: deck.dueCount + days * 3 + (deck.mastery < LOW_MASTERY ? 20 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, ATTENTION_LIMIT)
    .map(({ deck, reasons }) => ({ deck, reasons }))
}

export function getWeekTotal(days: readonly { cardsReviewed: number }[]) {
  return days.reduce((sum, day) => sum + day.cardsReviewed, 0)
}

export function getConsistencyLevel(cardsReviewed: number): ConsistencyLevel {
  if (cardsReviewed <= 0) return 0
  const above = LEVEL_THRESHOLDS.filter((threshold) => cardsReviewed > threshold).length
  return (above + 1) as ConsistencyLevel
}

export function getConsistency(days: readonly { cardsReviewed: number }[]) {
  const studiedDays = days.filter((day) => day.cardsReviewed > 0).length
  return {
    studiedDays,
    totalDays: days.length,
    percent: days.length ? Math.round((studiedDays / days.length) * 100) : 0,
  }
}

export function getMasteredProgress(points: MasteredPoint[]) {
  const first = points[0]
  const last = points[points.length - 1]
  return { current: last?.mastered ?? 0, gain: (last?.mastered ?? 0) - (first?.mastered ?? 0), since: first?.weekStart }
}
