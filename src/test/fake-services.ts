import type { Mocked } from 'vitest'
import type { AuthChangeListener, AuthUser } from '@/features/auth'
import { createMockDashboardRepository } from '@/features/dashboard'
import { createMockCardsRepository, createMockDecksRepository, createMockLibrary } from '@/features/decks'
import { createMockPreferencesRepository } from '@/features/settings'
import type { Services } from '@/services/services'

export type FakeServices = { [K in keyof Services]: Mocked<Services[K]> }

export const FAKE_USER: AuthUser = { id: 'user-1', email: 'maya@memora.app', fullName: 'Maya Costa' }

type FakeServicesOptions = {
  user?: AuthUser | null
}

function spyOnAll<T extends Record<string, (...args: never[]) => unknown>>(implementation: T) {
  return Object.fromEntries(
    Object.entries(implementation).map(([name, method]) => [name, vi.fn(method)]),
  ) as unknown as Mocked<T>
}

export function createFakeServices({ user = null }: FakeServicesOptions = {}): FakeServices {
  let currentUser = user
  const library = createMockLibrary()
  const listeners = new Set<AuthChangeListener>()
  const setUser = (next: AuthUser | null) => {
    currentUser = next
    listeners.forEach((listener) => listener(next))
  }

  return {
    auth: {
      signInWithPassword: vi.fn(async ({ email }) => {
        const signedIn = { ...FAKE_USER, email }
        setUser(signedIn)
        return signedIn
      }),
      signUp: vi.fn(async () => ({ userId: 'user-1', needsEmailConfirmation: true })),
      signOut: vi.fn(async () => setUser(null)),
      getCurrentUser: vi.fn(async () => currentUser),
      onAuthChange: vi.fn((listener: AuthChangeListener) => {
        listeners.add(listener)
        return () => listeners.delete(listener)
      }),
      resendConfirmation: vi.fn(async () => {}),
      updateProfile: vi.fn(async ({ fullName }) => {
        const updated = { ...(currentUser ?? FAKE_USER), fullName }
        setUser(updated)
        return updated
      }),
    },
    dashboard: {
      getSummary: vi.fn(() => createMockDashboardRepository().getSummary()),
    },
    decks: spyOnAll(createMockDecksRepository({ library })),
    cards: spyOnAll(createMockCardsRepository({ library })),
    preferences: spyOnAll(createMockPreferencesRepository()),
    analytics: {
      capture: vi.fn(),
      identify: vi.fn(),
      reset: vi.fn(),
      captureException: vi.fn(),
    },
  }
}
