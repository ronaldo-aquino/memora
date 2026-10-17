import posthog from 'posthog-js'
import type { PostHogConfig } from '@/config/env'
import type { Analytics } from './analytics'

export function createPostHogAnalytics({ key, host }: PostHogConfig): Analytics {
  posthog.init(key, { api_host: host, defaults: '2026-08-30', capture_exceptions: true })

  return {
    capture: (event, properties) => {
      posthog.capture(event, properties)
    },
    identify: (userId) => {
      posthog.identify(userId)
    },
    reset: () => {
      posthog.reset()
    },
    captureException: (error, context) => {
      posthog.captureException(error, context)
    },
  }
}
