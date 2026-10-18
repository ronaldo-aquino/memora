import { mapSupabaseError } from './map-supabase-error'

describe('mapSupabaseError', () => {
  it.each([
    ['invalid_credentials', 'errors.invalidCredentials'],
    ['email_not_confirmed', 'errors.emailNotConfirmed'],
    ['over_request_rate_limit', 'errors.rateLimited'],
  ])('maps code %s to %s', (code, expected) => {
    expect(mapSupabaseError({ code }).code).toBe(expected)
  })

  it('maps HTTP 429 to rate limited', () => {
    expect(mapSupabaseError({ status: 429 }).code).toBe('errors.rateLimited')
  })

  it('maps fetch failures to network error', () => {
    expect(mapSupabaseError({ name: 'AuthRetryableFetchError' }).code).toBe('errors.network')
  })

  it('maps a row level security refusal to forbidden', () => {
    expect(mapSupabaseError({ code: '42501', message: 'new row violates row-level security policy' }).code).toBe(
      'errors.forbidden',
    )
  })

  it('maps a database request that could not reach the server to network error', () => {
    expect(mapSupabaseError({ code: '', message: 'TypeError: Failed to fetch' }).code).toBe('errors.network')
  })

  it('falls back to unexpected and keeps the original error as cause', () => {
    const original = { code: 'something_else' }
    const error = mapSupabaseError(original)

    expect(error.code).toBe('errors.unexpected')
    expect(error.cause).toBe(original)
  })
})

describe('mapSupabaseError (sign up)', () => {
  it.each([
    ['user_already_exists', 'errors.emailAlreadyRegistered'],
    ['email_exists', 'errors.emailAlreadyRegistered'],
    ['weak_password', 'errors.weakPassword'],
  ])('maps code %s to %s', (code, expected) => {
    expect(mapSupabaseError({ code }).code).toBe(expected)
  })
})
