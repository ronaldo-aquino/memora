import type { DeckSummary } from '../api/dashboard-repository'
import {
  estimateReviewMinutes,
  getConsistencyLevel,
  getAttentionDecks,
  getConsistency,
  getGoalPercent,
  getGreeting,
  getMasteredProgress,
  getNextDeck,
  getRecentDecks,
  getTotals,
  getWeekTotal,
} from './dashboard-metrics'

const NOW = new Date(2026, 9, 17, 9, 0)
const daysAgo = (days: number) => new Date(2026, 9, 17 - days, 8, 0)

function deck(overrides: Partial<DeckSummary>): DeckSummary {
  return {
    id: 'deck',
    title: 'Deck',
    color: '#3346D3',
    cardCount: 10,
    dueCount: 0,
    mastery: 50,
    lastStudiedAt: daysAgo(0),
    ...overrides,
  }
}

describe('getGreeting', () => {
  it.each([
    [5, 'morning'],
    [11, 'morning'],
    [12, 'afternoon'],
    [17, 'afternoon'],
    [18, 'evening'],
    [23, 'evening'],
  ])('at %ih says good %s', (hour, expected) => {
    expect(getGreeting(hour)).toBe(expected)
  })
})

describe('totals', () => {
  const decks = [deck({ cardCount: 420, dueCount: 38 }), deck({ cardCount: 197, dueCount: 0 })]

  it('sums cards and due cards and counts decks with due cards', () => {
    expect(getTotals(decks)).toEqual({ cardCount: 617, dueCount: 38, deckCount: 2, dueDeckCount: 1 })
  })

  it('estimates about 8 seconds per due card, at least 1 minute', () => {
    expect(estimateReviewMinutes(128)).toBe(17)
    expect(estimateReviewMinutes(1)).toBe(1)
  })

  it('computes the daily goal percentage, capped at 100', () => {
    expect(getGoalPercent(46, 80)).toBe(57)
    expect(getGoalPercent(120, 80)).toBe(100)
  })

  it('picks the deck with the most due cards to start with', () => {
    expect(getNextDeck([deck({ id: 'a', dueCount: 12 }), deck({ id: 'b', dueCount: 38 })])?.id).toBe('b')
    expect(getNextDeck([deck({ dueCount: 0 })])).toBeNull()
  })

  it('lists the most recently studied decks first, never-studied last', () => {
    const recent = getRecentDecks(
      [
        deck({ id: 'old', lastStudiedAt: daysAgo(9) }),
        deck({ id: 'never', lastStudiedAt: null }),
        deck({ id: 'today', lastStudiedAt: daysAgo(0) }),
      ],
      2,
    )
    expect(recent.map((item) => item.id)).toEqual(['today', 'old'])
  })
})

describe('getAttentionDecks', () => {
  const decks = [
    deck({ id: 'chem', dueCount: 31, mastery: 29, lastStudiedAt: daysAgo(9) }),
    deck({ id: 'music', dueCount: 6, mastery: 70, lastStudiedAt: daysAgo(14) }),
    deck({ id: 'aws', dueCount: 17, mastery: 55, lastStudiedAt: daysAgo(5) }),
    deck({ id: 'anat', dueCount: 24, mastery: 48, lastStudiedAt: daysAgo(1) }),
    deck({ id: 'es', dueCount: 38, mastery: 62, lastStudiedAt: daysAgo(0) }),
  ]

  it('returns the 3 most urgent slipping decks', () => {
    expect(getAttentionDecks(decks, NOW).map((item) => item.deck.id)).toEqual(['chem', 'music', 'aws'])
  })

  it('explains why each deck needs attention', () => {
    const [chem, music, aws] = getAttentionDecks(decks, NOW)

    expect(chem.reasons).toEqual([
      { type: 'overdue', count: 31 },
      { type: 'notStudiedDays', count: 9 },
      { type: 'lowMastery', percent: 29 },
    ])
    expect(music.reasons).toEqual([
      { type: 'overdue', count: 6 },
      { type: 'notStudiedWeeks', count: 2 },
    ])
    expect(aws.reasons).toEqual([
      { type: 'overdue', count: 17 },
      { type: 'lastStudied', days: 5 },
    ])
  })

  it('returns nothing when every deck is on schedule', () => {
    expect(getAttentionDecks([deck({ dueCount: 3 })], NOW)).toEqual([])
  })
})

describe('activity', () => {
  it('sums the cards reviewed in the week', () => {
    expect(getWeekTotal([{ cardsReviewed: 34 }, { cardsReviewed: 46 }])).toBe(80)
  })

  it('computes the share of days studied', () => {
    const days = [{ cardsReviewed: 0 }, { cardsReviewed: 30 }, { cardsReviewed: 80 }, { cardsReviewed: 5 }]
    expect(getConsistency(days)).toEqual({ studiedDays: 3, totalDays: 4, percent: 75 })
  })

  it.each([
    [0, 0],
    [1, 1],
    [24, 1],
    [25, 2],
    [42, 2],
    [43, 3],
    [64, 3],
    [65, 4],
    [200, 4],
  ])('colors a day with %i cards at level %i (more cards, more intense)', (cards, level) => {
    expect(getConsistencyLevel(cards)).toBe(level)
  })

  it('computes how many cards were mastered over the period', () => {
    const points = [
      { weekStart: daysAgo(49), mastered: 410 },
      { weekStart: daysAgo(0), mastered: 802 },
    ]
    expect(getMasteredProgress(points)).toEqual({ current: 802, gain: 392, since: points[0].weekStart })
  })
})
