import { parseEnv } from '@/config/env'
import { ROUTES } from '@/config/routes'
import { createAnalytics } from '@/lib/analytics/create-analytics'
import { createSupabaseClient } from '@/lib/supabase/client'
import { createServices } from '@/services/create-services'
import type { Services } from '@/services/services'

export type BootstrapResult = { ok: true; services: Services } | { ok: false; error: unknown }

export function bootstrap(rawEnv: Record<string, unknown> = import.meta.env): BootstrapResult {
  try {
    const env = parseEnv(rawEnv)
    return {
      ok: true,
      services: createServices({
        supabase: createSupabaseClient(env),
        analytics: createAnalytics(env.posthog),
        emailRedirectTo: `${window.location.origin}${ROUTES.welcome}`,
        useMockData: env.useMockData,
      }),
    }
  } catch (error) {
    return { ok: false, error }
  }
}
