import { QueryClient } from '@tanstack/react-query'
import { CACHE_TIME_MS, createQueryClient, STALE_TIME_MS } from './query-client'
import { invalidateLearningData, queryKeys } from './query-keys'

describe('createQueryClient', () => {
  it('keeps data fresh for a while and in memory between pages', () => {
    const defaults = createQueryClient().getDefaultOptions().queries

    expect(defaults?.staleTime).toBe(STALE_TIME_MS)
    expect(defaults?.gcTime).toBe(CACHE_TIME_MS)
    expect(defaults?.retry).toBe(1)
  })

  it('does not retry in tests', () => {
    expect(createQueryClient({ retry: false }).getDefaultOptions().queries?.retry).toBe(false)
  })
})

describe('invalidateLearningData', () => {
  it('marks decks, cards and the dashboard as stale', async () => {
    const client = new QueryClient()
    client.setQueryData(queryKeys.deckList(), [])
    client.setQueryData(queryKeys.cards('deck-1'), [])
    client.setQueryData(queryKeys.dashboardSummary(), {})
    client.setQueryData(queryKeys.preferences(), {})

    await invalidateLearningData(client)

    expect(client.getQueryState(queryKeys.deckList())?.isInvalidated).toBe(true)
    expect(client.getQueryState(queryKeys.cards('deck-1'))?.isInvalidated).toBe(true)
    expect(client.getQueryState(queryKeys.dashboardSummary())?.isInvalidated).toBe(true)
    expect(client.getQueryState(queryKeys.preferences())?.isInvalidated).toBe(false)
  })
})
