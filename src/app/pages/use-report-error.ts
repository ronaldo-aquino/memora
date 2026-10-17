import { useEffect, useRef } from 'react'
import type { ErrorSource } from '@/lib/analytics/analytics'
import { safeTrack } from '@/lib/analytics/safe-track'
import { useServices } from '@/services/use-services'

export function useReportError(error: unknown, source: ErrorSource) {
  const { analytics } = useServices()
  const reported = useRef<unknown>(undefined)

  useEffect(() => {
    if (reported.current === error) return
    reported.current = error
    safeTrack(() => analytics.captureException(error, { source }))
  }, [analytics, error, source])
}
