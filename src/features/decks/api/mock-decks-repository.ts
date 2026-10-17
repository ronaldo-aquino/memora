import type { Deck, DecksRepository } from './decks-repository'
import { createMockLibrary, type MockLibrary } from './mock-library'

type Options = {
  now?: () => Date
  library?: MockLibrary
}

export function createMockDecksRepository({
  now,
  library = createMockLibrary({ now }),
}: Options = {}): DecksRepository {
  const colors = library.decks.map((deck) => deck.color)
  const deletedAt = new Map<string, number>()
  let created = 0

  const find = (id: string) => {
    const deck = library.decks.find((item) => item.id === id)
    if (!deck) throw new Error(`Deck ${id} not found`)
    return deck
  }

  return {
    async listDecks() {
      return library.decks.map((deck) => ({ ...deck }))
    },

    async getDeck(id) {
      const deck = library.decks.find((item) => item.id === id)
      return deck ? { ...deck } : null
    },

    async createDeck(input) {
      const deck: Deck = {
        id: crypto.randomUUID(),
        ...input,
        color: colors[created % colors.length],
        cardCount: 0,
        dueCount: 0,
        mastery: 0,
        lastStudiedAt: null,
      }
      created += 1
      library.decks = [deck, ...library.decks]
      return { ...deck }
    },

    async updateDeck(id, input) {
      const updated = { ...find(id), ...input }
      library.decks = library.decks.map((deck) => (deck.id === id ? updated : deck))
      return { ...updated }
    },

    async deleteDeck(id) {
      deletedAt.set(id, library.decks.indexOf(find(id)))
      library.decks = library.decks.filter((deck) => deck.id !== id)
    },

    async restoreDeck(deck) {
      const index = Math.min(deletedAt.get(deck.id) ?? 0, library.decks.length)
      deletedAt.delete(deck.id)
      library.decks = [...library.decks.slice(0, index), { ...deck }, ...library.decks.slice(index)]
    },
  }
}
