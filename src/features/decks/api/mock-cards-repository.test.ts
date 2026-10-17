import { createMockDecksRepository } from './mock-decks-repository'
import { createMockCardsRepository } from './mock-cards-repository'
import { createMockLibrary } from './mock-library'

function setup() {
  const library = createMockLibrary({ now: () => new Date(2026, 9, 17, 9, 0) })
  return { decks: createMockDecksRepository({ library }), cards: createMockCardsRepository({ library }) }
}

describe('createMockCardsRepository', () => {
  it('lists the cards of a deck', async () => {
    const { cards } = setup()

    const spanish = await cards.listCards('es')

    expect(spanish).toHaveLength(10)
    expect(spanish[2]).toMatchObject({
      deckId: 'es',
      front: 'la sobremesa',
      back: 'o tempo de conversa à mesa depois da refeição',
      schedule: expect.objectContaining({ state: 'new' }),
    })
  })

  it('creates, updates, duplicates and deletes cards, keeping the deck counts in sync', async () => {
    const { decks, cards } = setup()

    const created = await cards.createCard('es', { front: 'el perro', back: 'o cachorro' })
    expect(created).toMatchObject({ deckId: 'es', schedule: expect.objectContaining({ state: 'new' }) })
    expect(await decks.getDeck('es')).toMatchObject({ cardCount: 421, dueCount: 39 })

    await cards.updateCard(created.id, { front: 'el perro', back: 'o cão' })
    const copy = await cards.duplicateCard(created.id)
    expect(copy).toMatchObject({ front: 'el perro', back: 'o cão' })
    expect(copy.id).not.toBe(created.id)

    await cards.deleteCard(copy.id)
    const list = await cards.listCards('es')
    expect(list.at(-1)).toMatchObject({ id: created.id, back: 'o cão' })
    expect((await decks.getDeck('es'))?.cardCount).toBe(421)
  })

  it('places a duplicate right after the original', async () => {
    const { cards } = setup()
    const [first] = await cards.listCards('es')

    await cards.duplicateCard(first.id)

    expect((await cards.listCards('es'))[1].front).toBe(first.front)
  })

  it('imports many cards at once', async () => {
    const { decks, cards } = setup()

    const imported = await cards.importCards('geo', [
      { front: 'França', back: 'Paris' },
      { front: 'Japão', back: 'Tóquio' },
    ])

    expect(imported).toHaveLength(2)
    expect((await decks.getDeck('geo'))?.cardCount).toBe(199)
  })

  it('returns no deck for an unknown id', async () => {
    const { decks } = setup()

    expect(await decks.getDeck('nope')).toBeNull()
  })
})

describe('createMockCardsRepository (reviews)', () => {
  const NOW = new Date(2026, 9, 17, 9, 0)

  it('saves a review: new schedule, review log and deck progress', async () => {
    const { applyRating } = await import('@/lib/scheduling/scheduler')
    const { decks, cards } = setup()
    const [first] = await cards.listCards('es')
    const { schedule } = applyRating(first.schedule, 'easy', NOW)

    await cards.saveReview({
      cardId: first.id,
      schedule,
      rating: 'easy',
      kind: 'learning',
      reviewedAt: NOW,
      durationMs: 4200,
    })

    expect((await cards.listCards('es'))[0].schedule).toEqual(schedule)
    expect(await cards.listReviews('es')).toEqual([
      expect.objectContaining({ cardId: first.id, deckId: 'es', rating: 'easy', kind: 'learning', durationMs: 4200 }),
    ])
    expect(await decks.getDeck('es')).toMatchObject({ dueCount: 37, lastStudiedAt: NOW })
  })

  it('records practice without touching the schedule', async () => {
    const { decks, cards } = setup()
    const [first] = await cards.listCards('geo')

    await cards.saveReview({
      cardId: first.id,
      schedule: first.schedule,
      rating: 'good',
      kind: 'practice',
      reviewedAt: NOW,
      durationMs: 1000,
    })

    expect((await cards.listCards('geo'))[0].schedule).toEqual(first.schedule)
    expect(await cards.listReviews('geo')).toHaveLength(1)
    expect((await decks.getDeck('geo'))?.dueCount).toBe(0)
  })
})
