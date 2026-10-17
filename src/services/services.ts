import type { AuthRepository } from '@/features/auth'
import type { DashboardRepository } from '@/features/dashboard'
import type { CardsRepository, DecksRepository } from '@/features/decks'
import type { PreferencesRepository } from '@/features/settings'
import type { Analytics } from '@/lib/analytics/analytics'

export type Services = {
  auth: AuthRepository
  dashboard: DashboardRepository
  decks: DecksRepository
  cards: CardsRepository
  preferences: PreferencesRepository
  analytics: Analytics
}
