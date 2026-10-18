import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/query/query-keys'
import { useServices } from '@/services/use-services'
import type { DashboardSummary } from '../api/dashboard-repository'

type SummaryState =
  | { status: 'loading'; summary: null }
  | { status: 'ready'; summary: DashboardSummary }
  | { status: 'error'; summary: null }

export function useDashboardSummary(): SummaryState {
  const { dashboard } = useServices()
  const summaryQuery = useQuery({ queryKey: queryKeys.dashboardSummary(), queryFn: () => dashboard.getSummary() })

  if (summaryQuery.data) return { status: 'ready', summary: summaryQuery.data }
  return { status: summaryQuery.isError ? 'error' : 'loading', summary: null }
}
