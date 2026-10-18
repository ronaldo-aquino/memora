import { QueryClient } from '@tanstack/react-query'

export const STALE_TIME_MS = 5 * 60 * 1000
export const CACHE_TIME_MS = 30 * 60 * 1000

type Options = {
  retry?: number | false
}

export function createQueryClient({ retry = 1 }: Options = {}) {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: STALE_TIME_MS, gcTime: CACHE_TIME_MS, retry },
      mutations: { retry: false },
    },
  })
}
