import { z } from 'zod'

export const DEFAULT_POSTHOG_HOST = 'https://us.i.posthog.com'

const optionalString = z
  .string()
  .optional()
  .transform((value) => value?.trim() || undefined)

const envSchema = z.object({
  VITE_SUPABASE_URL: z
    .url()
    .refine(
      (value) => URL.parse(value)?.pathname === '/',
      'Use only the project URL (https://<ref>.supabase.co), without a path',
    )
    .transform((value) => new URL(value).origin),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  VITE_PUBLIC_POSTHOG_KEY: optionalString,
  VITE_PUBLIC_POSTHOG_HOST: optionalString.pipe(z.url().optional()),
  VITE_USE_MOCK_DATA: optionalString
    .transform((value) => value?.toLowerCase())
    .pipe(z.enum(['true', 'false']).optional()),
})

export type PostHogConfig = {
  key: string
  host: string
}

export type Env = {
  supabaseUrl: string
  supabasePublishableKey: string
  posthog: PostHogConfig | null
  useMockData: boolean
}

export function parseEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw)
  if (!result.success) {
    throw new Error(`Invalid environment variables:\n${z.prettifyError(result.error)}`)
  }

  const { data } = result
  return {
    supabaseUrl: data.VITE_SUPABASE_URL,
    supabasePublishableKey: data.VITE_SUPABASE_PUBLISHABLE_KEY,
    posthog: data.VITE_PUBLIC_POSTHOG_KEY
      ? { key: data.VITE_PUBLIC_POSTHOG_KEY, host: data.VITE_PUBLIC_POSTHOG_HOST ?? DEFAULT_POSTHOG_HOST }
      : null,
    useMockData: data.VITE_USE_MOCK_DATA === 'true',
  }
}
