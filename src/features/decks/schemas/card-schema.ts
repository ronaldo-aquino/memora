import { z } from 'zod'

export const CARD_FRONT_MAX_LENGTH = 300
export const CARD_BACK_MAX_LENGTH = 500

export const cardSchema = z.object({
  front: z.string().trim().min(1, 'validation.cardFrontRequired').max(CARD_FRONT_MAX_LENGTH, 'validation.maxLength'),
  back: z.string().trim().min(1, 'validation.cardBackRequired').max(CARD_BACK_MAX_LENGTH, 'validation.maxLength'),
})

export type CardValues = z.infer<typeof cardSchema>
