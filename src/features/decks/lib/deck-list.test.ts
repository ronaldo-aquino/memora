import type { Deck } from '../api/decks-repository'
import {
  countByFilter,
  getDeckDueStatus,
  getDecksSummary,
  getLastStudied,
  getStudyAction,
  matchesDeckFilter,
  matchesQuery,
  needsAttention,
  sortDecks,
} from './deck-list'

const NOW = new Date(2026, 9, 17, 9, 0)
const daysAgo = (days: number) => new Date(2026, 9, 17 - days, 8, 0)

function deck(overrides: Partial<Deck>): Deck {
  return {
    id: 'deck',
    title: 'Deck',
    description: '',
    color: '#3346D3',
    cardCount: 10,
    dueCount: 0,
    mastery: 50,
    lastStudiedAt: daysAgo(0),
    ...overrides,
  }
}

describe('needsAttention', () => {
  it.each([
    ['stale for a week', deck({ lastStudiedAt: daysAgo(7) }), true],
    ['many due and not studied today', deck({ dueCount: 15, lastStudiedAt: daysAgo(1) }), true],
    ['low mastery', deck({ mastery: 29 }), true],
    ['many due but studied today', deck({ dueCount: 38 }), false],
    ['never studied', deck({ lastStudiedAt: null, mastery: 0 }), false],
  ])('%s → %s', (_, value, expected) => {
    expect(needsAttention(value, NOW)).toBe(expected)
  })
})

describe('filters', () => {
  const decks = [
    deck({ id: 'due', dueCount: 3 }),
    deck({ id: 'mastered', mastery: 90 }),
    deck({ id: 'stale', lastStudiedAt: daysAgo(9) }),
    deck({ id: 'new', lastStudiedAt: null, cardCount: 0, mastery: 0 }),
  ]

  it('matches each filter', () => {
    expect(decks.filter((item) => matchesDeckFilter(item, 'due', NOW)).map((item) => item.id)).toEqual(['due'])
    expect(decks.filter((item) => matchesDeckFilter(item, 'mastered', NOW)).map((item) => item.id)).toEqual([
      'mastered',
    ])
    expect(decks.filter((item) => matchesDeckFilter(item, 'attention', NOW)).map((item) => item.id)).toEqual(['stale'])
    expect(decks.filter((item) => matchesDeckFilter(item, 'notStarted', NOW)).map((item) => item.id)).toEqual(['new'])
    expect(decks.filter((item) => matchesDeckFilter(item, 'all', NOW))).toHaveLength(4)
  })

  it('counts the decks of every filter', () => {
    expect(countByFilter(decks, NOW)).toEqual({ all: 4, due: 1, attention: 1, mastered: 1, notStarted: 1 })
  })
})

describe('matchesQuery', () => {
  const spanish = deck({ title: 'Espanhol — Vocabulário essencial', description: 'Palavras frequentes' })

  it('searches the title and the description, ignoring case and accents', () => {
    expect(matchesQuery(spanish, 'vocabulario')).toBe(true)
    expect(matchesQuery(spanish, 'FREQUENTES')).toBe(true)
    expect(matchesQuery(spanish, '  ')).toBe(true)
    expect(matchesQuery(spanish, 'química')).toBe(false)
  })
})

describe('sortDecks', () => {
  const decks = [
    deck({ id: 'b', title: 'Biologia', dueCount: 5, mastery: 70, cardCount: 50, lastStudiedAt: daysAgo(3) }),
    deck({ id: 'a', title: 'Álgebra', dueCount: 20, mastery: 30, cardCount: 10, lastStudiedAt: daysAgo(0) }),
    deck({ id: 'c', title: 'Cálculo', dueCount: 0, mastery: 90, cardCount: 200, lastStudiedAt: null }),
  ]
  const ids = (sort: Parameters<typeof sortDecks>[1]) => sortDecks(decks, sort, 'pt-BR').map((item) => item.id)

  it.each([
    ['recent', ['a', 'b', 'c']],
    ['due', ['a', 'b', 'c']],
    ['name', ['a', 'b', 'c']],
    ['mastery', ['a', 'b', 'c']],
    ['size', ['c', 'b', 'a']],
  ] as const)('sorts by %s', (sort, expected) => {
    expect(ids(sort)).toEqual(expected)
  })

  it('does not change the original list', () => {
    sortDecks(decks, 'size', 'pt-BR')
    expect(decks.map((item) => item.id)).toEqual(['b', 'a', 'c'])
  })
})

describe('deck status', () => {
  it('describes the due cards', () => {
    expect(getDeckDueStatus(deck({ dueCount: 38 }))).toEqual({ type: 'due', count: 38, urgent: true })
    expect(getDeckDueStatus(deck({ dueCount: 12 }))).toEqual({ type: 'due', count: 12, urgent: false })
    expect(getDeckDueStatus(deck({ dueCount: 0 }))).toEqual({ type: 'upToDate' })
    expect(getDeckDueStatus(deck({ dueCount: 0, cardCount: 0 }))).toEqual({ type: 'empty' })
  })

  it('chooses the study action', () => {
    expect(getStudyAction(deck({ dueCount: 3 }))).toBe('study')
    expect(getStudyAction(deck({ dueCount: 0 }))).toBe('practice')
    expect(getStudyAction(deck({ cardCount: 0 }))).toBe('addCards')
  })

  it.each([
    [null, { type: 'never' }],
    [daysAgo(0), { type: 'today' }],
    [daysAgo(1), { type: 'yesterday' }],
    [daysAgo(5), { type: 'days', count: 5 }],
    [daysAgo(9), { type: 'oneWeek' }],
    [daysAgo(14), { type: 'weeks', count: 2 }],
  ])('describes when the deck was last studied (%s)', (date, expected) => {
    expect(getLastStudied(date, NOW)).toEqual(expected)
  })

  it('summarizes all decks', () => {
    expect(getDecksSummary([deck({ cardCount: 420, dueCount: 38 }), deck({ cardCount: 197 })])).toEqual({
      deckCount: 2,
      cardCount: 617,
      dueCount: 38,
    })
  })
})
