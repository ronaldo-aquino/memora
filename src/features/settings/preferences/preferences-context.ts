import { createContext } from 'react'
import type { Preferences } from '../schemas/preferences-schema'

export type PreferencesState = {
  status: 'loading' | 'ready' | 'error'
  preferences: Preferences
  update: (patch: Partial<Preferences>) => Promise<void>
}

export const PreferencesContext = createContext<PreferencesState | null>(null)
