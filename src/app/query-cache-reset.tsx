import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, type ReactNode } from 'react'
import { useSession } from '@/features/auth'

export function QueryCacheReset({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const { status, user } = useSession()
  const userId = status === 'loading' ? undefined : (user?.id ?? null)
  const previous = useRef<string | null | undefined>(undefined)

  useEffect(() => {
    if (userId === undefined) return
    if (previous.current !== undefined && previous.current !== userId) queryClient.clear()
    previous.current = userId
  }, [queryClient, userId])

  return children
}
