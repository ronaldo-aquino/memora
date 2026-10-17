import type { Preferences } from '../schemas/preferences-schema'

export type PreferencesRepository = {
  getPreferences(): Promise<Preferences>
  updatePreferences(patch: Partial<Preferences>): Promise<Preferences>
}
