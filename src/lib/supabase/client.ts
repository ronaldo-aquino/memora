import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Env } from '@/config/env'
import type { Database } from './database.types'

export type AppSupabaseClient = SupabaseClient<Database>

export function createSupabaseClient(env: Pick<Env, 'supabaseUrl' | 'supabasePublishableKey'>): AppSupabaseClient {
  return createClient<Database>(env.supabaseUrl, env.supabasePublishableKey)
}
