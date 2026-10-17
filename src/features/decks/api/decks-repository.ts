export type Deck = {
  id: string
  title: string
  description: string
  color: string
  cardCount: number
  dueCount: number
  mastery: number
  lastStudiedAt: Date | null
}

export type DeckInput = {
  title: string
  description: string
}

export type DecksRepository = {
  listDecks(): Promise<Deck[]>
  getDeck(id: string): Promise<Deck | null>
  createDeck(input: DeckInput): Promise<Deck>
  updateDeck(id: string, input: DeckInput): Promise<Deck>
  deleteDeck(id: string): Promise<void>
  restoreDeck(deck: Deck): Promise<void>
}
