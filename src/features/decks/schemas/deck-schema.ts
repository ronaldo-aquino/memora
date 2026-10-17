import { z } from 'zod'

export const DECK_TITLE_MAX_LENGTH = 80
export const DECK_DESCRIPTION_MAX_LENGTH = 160

export const deckSchema = z.object({
  title: z.string().trim().min(1, 'validation.deckTitleRequired').max(DECK_TITLE_MAX_LENGTH, 'validation.maxLength'),
  description: z.string().trim().max(DECK_DESCRIPTION_MAX_LENGTH, 'validation.maxLength'),
})

export type DeckValues = z.infer<typeof deckSchema>
