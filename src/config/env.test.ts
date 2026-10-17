import { DEFAULT_POSTHOG_HOST, parseEnv } from './env'

const supabase = { VITE_SUPABASE_URL: 'http://127.0.0.1:54321', VITE_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_123' }

describe('parseEnv', () => {
  it('returns the parsed env', () => {
    expect(parseEnv(supabase)).toEqual({
      supabaseUrl: 'http://127.0.0.1:54321',
      supabasePublishableKey: 'sb_publishable_123',
      posthog: null,
      useMockData: false,
    })
  })

  describe('VITE_USE_MOCK_DATA', () => {
    it.each([
      ['true', true],
      ['false', false],
      [' TRUE ', true],
      [undefined, false],
      ['', false],
    ])('reads %s as %s', (value, expected) => {
      expect(parseEnv({ ...supabase, VITE_USE_MOCK_DATA: value }).useMockData).toBe(expected)
    })

    it('rejects anything other than true or false', () => {
      expect(() => parseEnv({ ...supabase, VITE_USE_MOCK_DATA: 'yes' })).toThrow(/VITE_USE_MOCK_DATA/)
    })
  })

  it('throws when a variable is missing', () => {
    expect(() => parseEnv({ VITE_SUPABASE_URL: 'http://127.0.0.1:54321' })).toThrow(/VITE_SUPABASE_PUBLISHABLE_KEY/)
  })

  it('throws when the url is invalid', () => {
    expect(() => parseEnv({ VITE_SUPABASE_URL: 'not-a-url', VITE_SUPABASE_PUBLISHABLE_KEY: 'key' })).toThrow(
      /VITE_SUPABASE_URL/,
    )
  })

  it('rejects a supabase url with a path (e.g. /rest/v1)', () => {
    expect(() => parseEnv({ ...supabase, VITE_SUPABASE_URL: 'https://abc.supabase.co/rest/v1/' })).toThrow(
      /VITE_SUPABASE_URL/,
    )
  })

  it('accepts a supabase url with a trailing slash', () => {
    expect(parseEnv({ ...supabase, VITE_SUPABASE_URL: 'https://abc.supabase.co/' }).supabaseUrl).toBe(
      'https://abc.supabase.co',
    )
  })

  describe('posthog', () => {
    it('is enabled when the key is set, using the default host', () => {
      expect(parseEnv({ ...supabase, VITE_PUBLIC_POSTHOG_KEY: 'phc_123' }).posthog).toEqual({
        key: 'phc_123',
        host: DEFAULT_POSTHOG_HOST,
      })
    })

    it('accepts a custom host', () => {
      const env = parseEnv({
        ...supabase,
        VITE_PUBLIC_POSTHOG_KEY: 'phc_123',
        VITE_PUBLIC_POSTHOG_HOST: 'https://eu.i.posthog.com',
      })
      expect(env.posthog?.host).toBe('https://eu.i.posthog.com')
    })

    it('is disabled when the key is empty', () => {
      expect(parseEnv({ ...supabase, VITE_PUBLIC_POSTHOG_KEY: '  ', VITE_PUBLIC_POSTHOG_HOST: '' }).posthog).toBeNull()
    })

    it('rejects an invalid host', () => {
      expect(() =>
        parseEnv({ ...supabase, VITE_PUBLIC_POSTHOG_KEY: 'phc_123', VITE_PUBLIC_POSTHOG_HOST: 'nope' }),
      ).toThrow(/VITE_PUBLIC_POSTHOG_HOST/)
    })
  })
})
