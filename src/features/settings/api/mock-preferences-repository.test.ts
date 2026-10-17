import { createMockPreferencesRepository, PREFERENCES_STORAGE_KEY } from './mock-preferences-repository'

describe('createMockPreferencesRepository', () => {
  it('starts with the defaults', async () => {
    expect(await createMockPreferencesRepository().getPreferences()).toMatchObject({
      newCardsPerDay: 20,
      dailyGoal: 80,
    })
  })

  it('saves changes in the browser', async () => {
    await createMockPreferencesRepository().updatePreferences({ dailyGoal: 50, showIntervals: false })

    expect(await createMockPreferencesRepository().getPreferences()).toMatchObject({
      dailyGoal: 50,
      showIntervals: false,
    })
  })

  it('falls back to the defaults when the stored value is invalid', async () => {
    localStorage.setItem(PREFERENCES_STORAGE_KEY, '{"dailyGoal":-3')

    expect(await createMockPreferencesRepository().getPreferences()).toMatchObject({ dailyGoal: 80 })
  })
})
