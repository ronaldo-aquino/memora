export const SUPPORTED_LANGUAGES = ['pt-BR', 'en-US'] as const
export type Language = (typeof SUPPORTED_LANGUAGES)[number]

export const DEFAULT_LANGUAGE: Language = 'pt-BR'
export const LANGUAGE_STORAGE_KEY = 'memora:language'

export function isSupportedLanguage(value: string): value is Language {
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(value)
}

export function normalizeLanguage(value: string | null | undefined): Language {
  if (!value) return DEFAULT_LANGUAGE
  if (isSupportedLanguage(value)) return value

  const base = value.toLowerCase().split(/[-_]/)[0]
  const match = SUPPORTED_LANGUAGES.find((lang) => lang.toLowerCase().startsWith(`${base}-`))
  return match ?? DEFAULT_LANGUAGE
}
