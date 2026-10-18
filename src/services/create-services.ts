import { createSupabaseAuthRepository } from '@/features/auth'
import { createMockDashboardRepository } from '@/features/dashboard'
import {
  createMockCardsRepository,
  createMockDecksRepository,
  createMockLibrary,
  createSupabaseCardsRepository,
  createSupabaseDecksRepository,
} from '@/features/decks'
import { createMockPreferencesRepository } from '@/features/settings'
import type { Analytics } from '@/lib/analytics/analytics'
import type { AppSupabaseClient } from '@/lib/supabase/client'
import type { Services } from './services'
import { createUnavailableRepository } from './unavailable-repository'

type Dependencies = {
  supabase: AppSupabaseClient
  analytics: Analytics
  emailRedirectTo?: string
  useMockData: boolean
}

function createMockData() {
  const library = createMockLibrary()
  return {
    dashboard: createMockDashboardRepository(),
    decks: createMockDecksRepository({ library }),
    cards: createMockCardsRepository({ library }),
    preferences: createMockPreferencesRepository(),
  }
}

function createBackendData(
  supabase: AppSupabaseClient,
): Pick<Services, 'dashboard' | 'decks' | 'cards' | 'preferences'> {
  return {
    dashboard: createUnavailableRepository(),
    decks: createSupabaseDecksRepository(supabase),
    cards: createSupabaseCardsRepository(supabase),
    preferences: createUnavailableRepository(),
  }
}

export function createServices({ supabase, analytics, emailRedirectTo, useMockData }: Dependencies): Services {
  return {
    auth: createSupabaseAuthRepository(supabase, { emailRedirectTo }),
    ...(useMockData ? createMockData() : createBackendData(supabase)),
    analytics,
  }
}
