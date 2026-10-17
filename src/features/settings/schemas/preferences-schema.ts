import { z } from 'zod'
import { FULL_NAME_MIN_LENGTH } from '@/features/auth'

export const NEW_CARDS_LIMITS = { min: 0, max: 999 } as const
export const DAILY_GOAL_LIMITS = { min: 1, max: 999 } as const
export const FULL_NAME_MAX_LENGTH = 80

export const preferencesSchema = z.object({
  newCardsPerDay: z.number().int().min(NEW_CARDS_LIMITS.min).max(NEW_CARDS_LIMITS.max),
  dailyGoal: z.number().int().min(DAILY_GOAL_LIMITS.min).max(DAILY_GOAL_LIMITS.max),
  showIntervals: z.boolean(),
  flipAnimation: z.boolean(),
})

export type Preferences = z.infer<typeof preferencesSchema>

export const DEFAULT_PREFERENCES: Preferences = {
  newCardsPerDay: 20,
  dailyGoal: 80,
  showIntervals: true,
  flipAnimation: true,
}

export const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(FULL_NAME_MIN_LENGTH, 'validation.fullNameMin')
    .max(FULL_NAME_MAX_LENGTH, 'validation.maxLength'),
})

export type ProfileValues = z.infer<typeof profileSchema>
