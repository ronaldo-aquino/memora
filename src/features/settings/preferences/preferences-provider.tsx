import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo, type ReactNode } from 'react'
import { queryKeys } from '@/lib/query/query-keys'
import { useServices } from '@/services/use-services'
import { DEFAULT_PREFERENCES, type Preferences } from '../schemas/preferences-schema'
import { PreferencesContext, type PreferencesState } from './preferences-context'

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { preferences: repository } = useServices()
  const queryClient = useQueryClient()
  const preferencesQuery = useQuery({ queryKey: queryKeys.preferences(), queryFn: () => repository.getPreferences() })
  const status: PreferencesState['status'] = preferencesQuery.data
    ? 'ready'
    : preferencesQuery.isError
      ? 'error'
      : 'loading'
  const preferences = preferencesQuery.data ?? DEFAULT_PREFERENCES

  const update = useCallback(
    async (patch: Partial<Preferences>) => {
      queryClient.setQueryData(queryKeys.preferences(), await repository.updatePreferences(patch))
    },
    [queryClient, repository],
  )

  const value = useMemo(() => ({ status, preferences, update }), [status, preferences, update])

  return <PreferencesContext value={value}>{children}</PreferencesContext>
}
