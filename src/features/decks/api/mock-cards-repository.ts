import { createNewSchedule, isDue } from '@/lib/scheduling/scheduler'
import type { Card, CardInput, CardsRepository } from './cards-repository'
import { adjustDeckCounts, createMockLibrary, type MockLibrary } from './mock-library'

type Options = {
  library?: MockLibrary
}

export function createMockCardsRepository({ library = createMockLibrary() }: Options = {}): CardsRepository {
  const find = (cardId: string) => {
    const card = library.cards.find((item) => item.id === cardId)
    if (!card) throw new Error(`Card ${cardId} not found`)
    return card
  }

  const newCard = (deckId: string, input: CardInput): Card => {
    const createdAt = library.now()
    return {
      id: crypto.randomUUID(),
      deckId,
      front: input.front,
      back: input.back,
      createdAt,
      schedule: createNewSchedule(createdAt),
    }
  }

  return {
    async listCards(deckId) {
      return library.cards.filter((card) => card.deckId === deckId).map((card) => ({ ...card }))
    },

    async createCard(deckId, input) {
      const card = newCard(deckId, input)
      library.cards = [...library.cards, card]
      adjustDeckCounts(library, deckId, 1, 1)
      return { ...card }
    },

    async updateCard(cardId, input) {
      const updated = { ...find(cardId), ...input }
      library.cards = library.cards.map((card) => (card.id === cardId ? updated : card))
      return { ...updated }
    },

    async duplicateCard(cardId) {
      const original = find(cardId)
      const copy = newCard(original.deckId, original)
      const index = library.cards.indexOf(original)
      library.cards = [...library.cards.slice(0, index + 1), copy, ...library.cards.slice(index + 1)]
      adjustDeckCounts(library, original.deckId, 1, 1)
      return { ...copy }
    },

    async deleteCard(cardId) {
      const card = find(cardId)
      library.cards = library.cards.filter((item) => item.id !== cardId)
      adjustDeckCounts(library, card.deckId, -1, 0)
    },

    async saveReview({ cardId, schedule, rating, kind, reviewedAt, durationMs }) {
      const card = find(cardId)
      const endOfDay = new Date(reviewedAt.getFullYear(), reviewedAt.getMonth(), reviewedAt.getDate() + 1)
      const clearedToday = isDue(card.schedule, reviewedAt) && !isDue(schedule, endOfDay)
      if (kind !== 'practice') {
        library.cards = library.cards.map((item) => (item.id === cardId ? { ...item, schedule } : item))
        if (clearedToday) adjustDeckCounts(library, card.deckId, 0, -1)
      }
      library.decks = library.decks.map((deck) =>
        deck.id === card.deckId ? { ...deck, lastStudiedAt: reviewedAt } : deck,
      )
      library.reviews = [
        ...library.reviews,
        {
          id: crypto.randomUUID(),
          cardId,
          deckId: card.deckId,
          rating,
          kind,
          reviewedAt,
          durationMs,
          scheduledDays: kind === 'practice' ? card.schedule.scheduledDays : schedule.scheduledDays,
        },
      ]
    },

    async listReviews(deckId) {
      return library.reviews.filter((review) => review.deckId === deckId).map((review) => ({ ...review }))
    },

    async importCards(deckId, inputs) {
      const cards = inputs.map((input) => newCard(deckId, input))
      library.cards = [...library.cards, ...cards]
      adjustDeckCounts(library, deckId, cards.length, cards.length)
      return cards.map((card) => ({ ...card }))
    },
  }
}
