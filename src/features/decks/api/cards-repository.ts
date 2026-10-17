import type { CardSchedule, Rating } from '@/lib/scheduling/scheduler'

export type Card = {
  id: string
  deckId: string
  front: string
  back: string
  createdAt: Date
  schedule: CardSchedule
}

export type CardInput = {
  front: string
  back: string
}

export type ReviewKind = 'review' | 'learning' | 'practice'

export type ReviewInput = {
  cardId: string
  schedule: CardSchedule
  rating: Rating
  kind: ReviewKind
  reviewedAt: Date
  durationMs: number
}

export type ReviewRecord = {
  id: string
  cardId: string
  deckId: string
  rating: Rating
  kind: ReviewKind
  reviewedAt: Date
  durationMs: number
  scheduledDays: number
}

export type CardsRepository = {
  listCards(deckId: string): Promise<Card[]>
  createCard(deckId: string, input: CardInput): Promise<Card>
  updateCard(cardId: string, input: CardInput): Promise<Card>
  duplicateCard(cardId: string): Promise<Card>
  deleteCard(cardId: string): Promise<void>
  importCards(deckId: string, inputs: CardInput[]): Promise<Card[]>
  saveReview(review: ReviewInput): Promise<void>
  listReviews(deckId: string): Promise<ReviewRecord[]>
}
