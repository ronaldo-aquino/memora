import type { Rating } from '@/lib/scheduling/scheduler'

export const RATING_SOFT_CLASS: Record<Rating, string> = {
  again: 'bg-rating-again-soft text-rating-again',
  hard: 'bg-rating-hard-soft text-rating-hard',
  good: 'bg-rating-good-soft text-rating-good',
  easy: 'bg-rating-easy-soft text-rating-easy',
}

export const RATING_BUTTON_CLASS: Record<Rating, string> = {
  again: 'border-rating-again/25 hover:border-rating-again/60',
  hard: 'border-rating-hard/25 hover:border-rating-hard/60',
  good: 'border-rating-good/25 hover:border-rating-good/60',
  easy: 'border-rating-easy/25 hover:border-rating-easy/60',
}

export const RATING_BAR_CLASS: Record<Rating, string> = {
  again: 'bg-strength-1',
  hard: 'bg-strength-2',
  good: 'bg-success',
  easy: 'bg-primary',
}
