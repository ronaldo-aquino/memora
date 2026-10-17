import { DEFAULT_PREFERENCES, preferencesSchema, type Preferences } from '../schemas/preferences-schema'
import type { PreferencesRepository } from './preferences-repository'

export const PREFERENCES_STORAGE_KEY = 'memora:preferences'

function read(): Preferences {
  try {
    const stored = localStorage.getItem(PREFERENCES_STORAGE_KEY)
    const parsed = preferencesSchema.safeParse(
      stored ? { ...DEFAULT_PREFERENCES, ...JSON.parse(stored) } : DEFAULT_PREFERENCES,
    )
    return parsed.success ? parsed.data : DEFAULT_PREFERENCES
  } catch {
    return DEFAULT_PREFERENCES
  }
}

function write(preferences: Preferences) {
  try {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences))
  } catch {
    return
  }
}

export function createMockPreferencesRepository(): PreferencesRepository {
  return {
    async getPreferences() {
      return read()
    },

    async updatePreferences(patch) {
      const next = preferencesSchema.parse({ ...read(), ...patch })
      write(next)
      return next
    },
  }
}
