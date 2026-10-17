import { bootstrap } from './bootstrap'

describe('bootstrap', () => {
  it('creates the services when the env is valid', () => {
    const result = bootstrap({
      VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_123',
    })

    expect(result.ok).toBe(true)
    expect(result.ok && Object.keys(result.services).sort()).toEqual([
      'analytics',
      'auth',
      'cards',
      'dashboard',
      'decks',
      'preferences',
    ])
  })

  it('returns the error instead of throwing when the env is invalid', () => {
    const result = bootstrap({})

    expect(result.ok).toBe(false)
    expect(!result.ok && result.error).toBeInstanceOf(Error)
  })
})
