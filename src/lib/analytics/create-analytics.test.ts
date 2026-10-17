import { createAnalytics } from './create-analytics'
import { createPostHogAnalytics } from './posthog-analytics'

vi.mock('./posthog-analytics', () => ({
  createPostHogAnalytics: vi.fn(() => ({
    capture: vi.fn(),
    identify: vi.fn(),
    reset: vi.fn(),
    captureException: vi.fn(),
  })),
}))

describe('createAnalytics', () => {
  it('uses PostHog when configured', () => {
    const config = { key: 'phc_123', host: 'https://us.i.posthog.com' }

    createAnalytics(config)

    expect(createPostHogAnalytics).toHaveBeenCalledWith(config)
  })

  it('falls back to a no-op implementation when not configured', () => {
    const analytics = createAnalytics(null)

    expect(createPostHogAnalytics).not.toHaveBeenCalled()
    expect(() => {
      analytics.capture('sign_in_succeeded', {})
      analytics.identify('user-1')
      analytics.reset()
      analytics.captureException(new Error('boom'), { source: 'route' })
    }).not.toThrow()
  })
})
