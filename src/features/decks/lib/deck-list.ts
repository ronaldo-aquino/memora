import { daysSince } from '@/lib/dates'
import type { Deck } from '../api/decks-repository'

export const DECK_FILTERS = ['all', 'due', 'attention', 'mastered', 'notStarted'] as const
export type DeckFilter = (typeof DECK_FILTERS)[number]

export const DECK_SORTS = ['recent', 'due', 'name', 'mastery', 'size'] as const
export type DeckSort = (typeof DECK_SORTS)[number]

export type DeckDueStatus = { type: 'due'; count: number; urgent: boolean } | { type: 'upToDate' } | { type: 'empty' }
export type StudyAction = 'study' | 'practice' | 'addCards'
export type LastStudied =
  { type: 'never' | 'today' | 'yesterday' | 'oneWeek' } | { type: 'days' | 'weeks'; count: number }

type AttentionInput = Pick<Deck, 'dueCount' | 'mastery' | 'lastStudiedAt'>

const STALE_DAYS = 7
const MANY_DUE = 15
const LOW_MASTERY = 35
const MASTERED = 85
const URGENT_DUE = 25

export function needsAttention(deck: AttentionInput, now: Date) {
  if (!deck.lastStudiedAt) return false
  const days = daysSince(deck.lastStudiedAt, now)
  return days >= STALE_DAYS || (deck.dueCount >= MANY_DUE && days >= 1) || deck.mastery < LOW_MASTERY
}

export function matchesDeckFilter(deck: Deck, filter: DeckFilter, now: Date) {
  switch (filter) {
    case 'all':
      return true
    case 'due':
      return deck.dueCount > 0
    case 'attention':
      return needsAttention(deck, now)
    case 'mastered':
      return deck.mastery >= MASTERED
    case 'notStarted':
      return deck.lastStudiedAt === null
  }
}

export function countByFilter(decks: Deck[], now: Date) {
  return Object.fromEntries(
    DECK_FILTERS.map((filter) => [filter, decks.filter((deck) => matchesDeckFilter(deck, filter, now)).length]),
  ) as Record<DeckFilter, number>
}

function normalize(text: string) {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase()
    .trim()
}

export function matchesQuery(deck: Deck, query: string) {
  const term = normalize(query)
  return !term || normalize(`${deck.title} ${deck.description}`).includes(term)
}

export function sortDecks(decks: Deck[], sort: DeckSort, language: string) {
  const time = (deck: Deck) => deck.lastStudiedAt?.getTime() ?? -Infinity
  const compare: Record<DeckSort, (a: Deck, b: Deck) => number> = {
    recent: (a, b) => time(b) - time(a),
    due: (a, b) => b.dueCount - a.dueCount,
    name: (a, b) => a.title.localeCompare(b.title, language),
    mastery: (a, b) => a.mastery - b.mastery,
    size: (a, b) => b.cardCount - a.cardCount,
  }
  return [...decks].sort(compare[sort])
}

export function getDeckDueStatus(deck: Deck): DeckDueStatus {
  if (deck.dueCount > 0) return { type: 'due', count: deck.dueCount, urgent: deck.dueCount >= URGENT_DUE }
  return deck.cardCount > 0 ? { type: 'upToDate' } : { type: 'empty' }
}

export function getStudyAction(deck: Deck): StudyAction {
  if (deck.cardCount === 0) return 'addCards'
  return deck.dueCount > 0 ? 'study' : 'practice'
}

export function getLastStudied(date: Date | null, now: Date): LastStudied {
  if (!date) return { type: 'never' }
  const days = daysSince(date, now)
  if (days <= 0) return { type: 'today' }
  if (days === 1) return { type: 'yesterday' }
  if (days < STALE_DAYS) return { type: 'days', count: days }
  if (days < 2 * STALE_DAYS) return { type: 'oneWeek' }
  return { type: 'weeks', count: Math.floor(days / STALE_DAYS) }
}

export function getDecksSummary(decks: Deck[]) {
  return {
    deckCount: decks.length,
    cardCount: decks.reduce((sum, deck) => sum + deck.cardCount, 0),
    dueCount: decks.reduce((sum, deck) => sum + deck.dueCount, 0),
  }
}
