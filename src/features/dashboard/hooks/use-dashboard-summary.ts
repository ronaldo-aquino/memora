import { useEffect, useState } from 'react'
import { useServices } from '@/services/use-services'
import type { DashboardSummary } from '../api/dashboard-repository'

type SummaryState =
  | { status: 'loading'; summary: null }
  | { status: 'ready'; summary: DashboardSummary }
  | { status: 'error'; summary: null }

export function useDashboardSummary() {
  const { dashboard } = useServices()
  const [state, setState] = useState<SummaryState>({ status: 'loading', summary: null })

  useEffect(() => {
    let active = true
    dashboard
      .getSummary()
      .then((summary) => active && setState({ status: 'ready', summary }))
      .catch(() => active && setState({ status: 'error', summary: null }))
    return () => {
      active = false
    }
  }, [dashboard])

  return state
}
