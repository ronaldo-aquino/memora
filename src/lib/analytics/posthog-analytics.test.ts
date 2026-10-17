import posthog from 'posthog-js'
import { createPostHogAnalytics } from './posthog-analytics'

vi.mock('posthog-js', () => ({
  default: { init: vi.fn(), capture: vi.fn(), identify: vi.fn(), reset: vi.fn(), captureException: vi.fn() },
}))

describe('createPostHogAnalytics', () => {
  const analytics = () => createPostHogAnalytics({ key: 'phc_123', host: 'https://us.i.posthog.com' })

  it('initializes PostHog with the key and host', () => {
    analytics()

    expect(posthog.init).toHaveBeenCalledWith(
      'phc_123',
      expect.objectContaining({ api_host: 'https://us.i.posthog.com' }),
    )
  })

  it('turns on exception autocapture', () => {
    analytics()

    expect(posthog.init).toHaveBeenCalledWith('phc_123', expect.objectContaining({ capture_exceptions: true }))
  })

  it('forwards handled exceptions to error tracking', () => {
    const error = new Error('boom')

    analytics().captureException(error, { source: 'route' })

    expect(posthog.captureException).toHaveBeenCalledWith(error, { source: 'route' })
  })

  it('forwards capture, identify and reset', () => {
    const instance = analytics()

    instance.capture('sign_in_failed', { reason: 'errors.network' })
    instance.identify('user-1')
    instance.reset()

    expect(posthog.capture).toHaveBeenCalledWith('sign_in_failed', { reason: 'errors.network' })
    expect(posthog.identify).toHaveBeenCalledWith('user-1')
    expect(posthog.reset).toHaveBeenCalled()
  })
})
