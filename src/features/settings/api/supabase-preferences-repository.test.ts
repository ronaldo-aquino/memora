import type { AppSupabaseClient } from '@/lib/supabase/client'
import { DEFAULT_PREFERENCES } from '../schemas/preferences-schema'
import { createSupabasePreferencesRepository } from './supabase-preferences-repository'

const COLUMNS = 'new_cards_per_day, daily_goal, show_intervals, flip_animation'
const ROW = { new_cards_per_day: 12, daily_goal: 50, show_intervals: false, flip_animation: true }

function createQueryMock(response: unknown) {
  const query = {
    select: vi.fn(() => query),
    upsert: vi.fn(() => query),
    maybeSingle: vi.fn().mockResolvedValue(response),
    single: vi.fn().mockResolvedValue(response),
  }
  const from = vi.fn(() => query)
  const client = { from } as unknown as AppSupabaseClient
  return { client, from, query }
}

describe('createSupabasePreferencesRepository', () => {
  it('loads the saved study preferences of the user', async () => {
    const { client, from, query } = createQueryMock({ data: ROW, error: null })

    const preferences = await createSupabasePreferencesRepository(client).getPreferences()

    expect(from).toHaveBeenCalledWith('user_preferences')
    expect(query.select).toHaveBeenCalledWith(COLUMNS)
    expect(preferences).toEqual({ newCardsPerDay: 12, dailyGoal: 50, showIntervals: false, flipAnimation: true })
  })

  it('uses the defaults when the user never changed anything', async () => {
    const { client } = createQueryMock({ data: null, error: null })

    expect(await createSupabasePreferencesRepository(client).getPreferences()).toEqual(DEFAULT_PREFERENCES)
  })

  it('saves only the changed preference, creating the row the first time', async () => {
    const { client, query } = createQueryMock({ data: { ...ROW, daily_goal: 30 }, error: null })

    const preferences = await createSupabasePreferencesRepository(client).updatePreferences({ dailyGoal: 30 })

    expect(query.upsert).toHaveBeenCalledWith({ daily_goal: 30 }, { onConflict: 'user_id' })
    expect(query.select).toHaveBeenCalledWith(COLUMNS)
    expect(preferences.dailyGoal).toBe(30)
  })

  it('maps every preference to its column', async () => {
    const { client, query } = createQueryMock({ data: ROW, error: null })

    await createSupabasePreferencesRepository(client).updatePreferences({
      newCardsPerDay: 5,
      showIntervals: true,
      flipAnimation: false,
    })

    expect(query.upsert).toHaveBeenCalledWith(
      { new_cards_per_day: 5, show_intervals: true, flip_animation: false },
      { onConflict: 'user_id' },
    )
  })

  it('throws a translated error when the preferences cannot be loaded or saved', async () => {
    const failure = { data: null, error: { code: '', message: 'TypeError: Failed to fetch' } }

    await expect(
      createSupabasePreferencesRepository(createQueryMock(failure).client).getPreferences(),
    ).rejects.toMatchObject({ code: 'errors.network' })
    await expect(
      createSupabasePreferencesRepository(createQueryMock(failure).client).updatePreferences({ dailyGoal: 2 }),
    ).rejects.toMatchObject({ code: 'errors.network' })
  })
})
