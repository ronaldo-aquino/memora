import { DEFAULT_PREFERENCES, preferencesSchema, profileSchema } from './preferences-schema'

describe('preferencesSchema', () => {
  it('accepts the defaults', () => {
    expect(preferencesSchema.parse(DEFAULT_PREFERENCES)).toEqual({
      newCardsPerDay: 20,
      dailyGoal: 80,
      showIntervals: true,
      flipAnimation: true,
    })
  })

  it.each([
    [{ newCardsPerDay: -1 }, 'newCardsPerDay'],
    [{ newCardsPerDay: 1000 }, 'newCardsPerDay'],
    [{ newCardsPerDay: 2.5 }, 'newCardsPerDay'],
    [{ dailyGoal: 0 }, 'dailyGoal'],
    [{ dailyGoal: 1000 }, 'dailyGoal'],
  ])('rejects %o', (patch, path) => {
    const result = preferencesSchema.safeParse({ ...DEFAULT_PREFERENCES, ...patch })
    expect(result.success ? null : result.error.issues[0].path[0]).toBe(path)
  })
})

describe('profileSchema', () => {
  it('requires a full name', () => {
    expect(profileSchema.safeParse({ fullName: ' M ' }).success).toBe(false)
    expect(profileSchema.parse({ fullName: ' Maya Costa ' })).toEqual({ fullName: 'Maya Costa' })
  })
})
