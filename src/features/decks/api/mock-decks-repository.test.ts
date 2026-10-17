import { getDecksSummary } from '../lib/deck-list'
import { createMockDecksRepository } from './mock-decks-repository'

const NOW = new Date(2026, 9, 17, 9, 0)

describe('createMockDecksRepository', () => {
  it('starts with the prototype decks', async () => {
    const decks = await createMockDecksRepository({ now: () => NOW }).listDecks()

    expect(getDecksSummary(decks)).toEqual({ deckCount: 7, cardCount: 1357, dueCount: 128 })
    expect(decks[0]).toMatchObject({ id: 'es', title: 'Espanhol — Vocabulário essencial', dueCount: 38 })
  })

  it('creates empty, not started decks with unique ids', async () => {
    const repository = createMockDecksRepository({ now: () => NOW })

    const first = await repository.createDeck({ title: 'Português', description: 'Frases de viagem' })
    const second = await repository.createDeck({ title: 'Química', description: '' })

    expect(first).toMatchObject({ title: 'Português', cardCount: 0, dueCount: 0, mastery: 0, lastStudiedAt: null })
    expect(first.id).not.toBe(second.id)
    expect(await repository.listDecks()).toHaveLength(9)
  })

  it('updates, deletes and restores decks', async () => {
    const repository = createMockDecksRepository({ now: () => NOW })

    const updated = await repository.updateDeck('es', { title: 'Espanhol', description: 'Novo' })
    expect(updated).toMatchObject({ id: 'es', title: 'Espanhol', description: 'Novo', cardCount: 420 })

    await repository.deleteDeck('es')
    expect((await repository.listDecks()).some((deck) => deck.id === 'es')).toBe(false)

    await repository.restoreDeck(updated)
    expect((await repository.listDecks()).find((deck) => deck.id === 'es')?.title).toBe('Espanhol')
  })
})
