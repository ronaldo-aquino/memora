import { DEFAULT_LANGUAGE, isSupportedLanguage, normalizeLanguage } from './config'

describe('isSupportedLanguage', () => {
  it('accepts supported languages', () => {
    expect(isSupportedLanguage('pt-BR')).toBe(true)
    expect(isSupportedLanguage('en-US')).toBe(true)
  })

  it('rejects unsupported languages', () => {
    expect(isSupportedLanguage('es-ES')).toBe(false)
  })
})

describe('normalizeLanguage', () => {
  it.each([
    ['pt-BR', 'pt-BR'],
    ['en-US', 'en-US'],
    ['pt', 'pt-BR'],
    ['pt-PT', 'pt-BR'],
    ['en', 'en-US'],
    ['en-GB', 'en-US'],
    ['en_us', 'en-US'],
  ])('maps %s to %s', (input, expected) => {
    expect(normalizeLanguage(input)).toBe(expected)
  })

  it('falls back to the default language', () => {
    expect(normalizeLanguage('fr-FR')).toBe(DEFAULT_LANGUAGE)
    expect(normalizeLanguage(undefined)).toBe(DEFAULT_LANGUAGE)
    expect(normalizeLanguage('')).toBe(DEFAULT_LANGUAGE)
  })
})
