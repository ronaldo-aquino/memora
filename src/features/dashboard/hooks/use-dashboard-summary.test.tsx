import { renderHook, waitFor } from '@testing-library/react'
import { createFakeServices } from '@/test/fake-services'
import { createWrapper } from '@/test/render'
import { useDashboardSummary } from './use-dashboard-summary'

describe('useDashboardSummary', () => {
  it('loads the summary', async () => {
    const services = createFakeServices()
    const { result } = renderHook(() => useDashboardSummary(), { wrapper: createWrapper({ services }) })

    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('ready'))
    expect(result.current.summary?.reviewedToday).toBe(46)
  })

  it('exposes failures', async () => {
    const services = createFakeServices()
    services.dashboard.getSummary.mockRejectedValue(new Error('boom'))
    const { result } = renderHook(() => useDashboardSummary(), { wrapper: createWrapper({ services }) })

    await waitFor(() => expect(result.current.status).toBe('error'))
  })
})
