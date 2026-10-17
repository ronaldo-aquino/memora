import type { PostHogConfig } from '@/config/env'
import type { Analytics } from './analytics'
import { createPostHogAnalytics } from './posthog-analytics'

const noopAnalytics: Analytics = {
  capture: () => {},
  identify: () => {},
  reset: () => {},
  captureException: () => {},
}

export function createAnalytics(config: PostHogConfig | null): Analytics {
  return config ? createPostHogAnalytics(config) : noopAnalytics
}
