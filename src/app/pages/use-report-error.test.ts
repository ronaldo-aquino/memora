import { renderHook } from '@testing-library/react'
import { createFakeServices } from '@/test/fake-services'
import { createWrapper } from '@/test/render'
import { useReportError } from './use-report-error'

describe('useReportError', () => {
  it('sends the error to error tracking once', () => {
    const services = createFakeServices()
    const error = new Error('boom')

    const { rerender } = renderHook(() => useReportError(error, 'route'), { wrapper: createWrapper({ services }) })
    rerender()

    expect(services.analytics.captureException).toHaveBeenCalledTimes(1)
    expect(services.analytics.captureException).toHaveBeenCalledWith(error, { source: 'route' })
  })

  it('never breaks the page when error tracking fails', () => {
    const services = createFakeServices()
    services.analytics.captureException.mockImplementation(() => {
      throw new Error('tracking down')
    })

    expect(() =>
      renderHook(() => useReportError(new Error('boom'), 'route'), { wrapper: createWrapper({ services }) }),
    ).not.toThrow()
  })
})
