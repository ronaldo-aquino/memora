import type { AppSupabaseClient } from '@/lib/supabase/client'
import type { Tables, TablesInsert } from '@/lib/supabase/database.types'
import { mapSupabaseError } from '@/lib/supabase/map-supabase-error'
import { DEFAULT_PREFERENCES, type Preferences } from '../schemas/preferences-schema'
import type { PreferencesRepository } from './preferences-repository'

const PREFERENCES_COLUMNS = 'new_cards_per_day, daily_goal, show_intervals, flip_animation'

type PreferencesRow = Pick<
  Tables<'user_preferences'>,
  'new_cards_per_day' | 'daily_goal' | 'show_intervals' | 'flip_animation'
>

function toPreferences(row: PreferencesRow): Preferences {
  return {
    newCardsPerDay: row.new_cards_per_day,
    dailyGoal: row.daily_goal,
    showIntervals: row.show_intervals,
    flipAnimation: row.flip_animation,
  }
}

function toColumns(patch: Partial<Preferences>): TablesInsert<'user_preferences'> {
  return {
    ...(patch.newCardsPerDay !== undefined && { new_cards_per_day: patch.newCardsPerDay }),
    ...(patch.dailyGoal !== undefined && { daily_goal: patch.dailyGoal }),
    ...(patch.showIntervals !== undefined && { show_intervals: patch.showIntervals }),
    ...(patch.flipAnimation !== undefined && { flip_animation: patch.flipAnimation }),
  }
}

export function createSupabasePreferencesRepository(client: AppSupabaseClient): PreferencesRepository {
  return {
    async getPreferences() {
      const { data, error } = await client.from('user_preferences').select(PREFERENCES_COLUMNS).maybeSingle()
      if (error) throw mapSupabaseError(error)

      return data ? toPreferences(data) : DEFAULT_PREFERENCES
    },

    async updatePreferences(patch) {
      const { data, error } = await client
        .from('user_preferences')
        .upsert(toColumns(patch), { onConflict: 'user_id' })
        .select(PREFERENCES_COLUMNS)
        .single()
      if (error) throw mapSupabaseError(error)

      return toPreferences(data)
    },
  }
}
