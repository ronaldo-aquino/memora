import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useServices } from '@/services/use-services'
import { DEFAULT_PREFERENCES, type Preferences } from '../schemas/preferences-schema'
import { PreferencesContext, type PreferencesState } from './preferences-context'

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { preferences: repository } = useServices()
  const [status, setStatus] = useState<PreferencesState['status']>('loading')
  const [preferences, setPreferences] = useState<Preferences>(DEFAULT_PREFERENCES)

  useEffect(() => {
    let active = true
    repository
      .getPreferences()
      .then((loaded) => {
        if (!active) return
        setPreferences(loaded)
        setStatus('ready')
      })
      .catch(() => active && setStatus('error'))
    return () => {
      active = false
    }
  }, [repository])

  const update = useCallback(
    async (patch: Partial<Preferences>) => {
      setPreferences(await repository.updatePreferences(patch))
    },
    [repository],
  )

  const value = useMemo(() => ({ status, preferences, update }), [status, preferences, update])

  return <PreferencesContext value={value}>{children}</PreferencesContext>
}
