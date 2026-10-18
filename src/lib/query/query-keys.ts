import type { QueryClient } from '@tanstack/react-query'

export const queryKeys = {
  decks: () => ['decks'] as const,
  deckList: () => ['decks', 'list'] as const,
  deck: (deckId: string) => ['decks', 'detail', deckId] as const,
  cards: (deckId: string) => ['decks', 'cards', deckId] as const,
  dashboard: () => ['dashboard'] as const,
  dashboardSummary: () => ['dashboard', 'summary'] as const,
  preferences: () => ['preferences'] as const,
}

type InvalidateOptions = {
  refetchActive?: boolean
}

export function invalidateLearningData(client: QueryClient, { refetchActive = true }: InvalidateOptions = {}) {
  const refetchType = refetchActive ? 'active' : 'none'
  return Promise.all([
    client.invalidateQueries({ queryKey: queryKeys.decks(), refetchType }),
    client.invalidateQueries({ queryKey: queryKeys.dashboard(), refetchType }),
  ])
}
