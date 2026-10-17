import { SUPPORTED_LANGUAGES } from './config'
import { resources } from './resources'

function flattenKeys(obj: object, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return value && typeof value === 'object' ? flattenKeys(value, path) : [path]
  })
}

describe('locales', () => {
  const reference = flattenKeys(resources['pt-BR'].common).sort()

  it.each(SUPPORTED_LANGUAGES)('%s has exactly the same keys as pt-BR', (lang) => {
    expect(flattenKeys(resources[lang].common).sort()).toEqual(reference)
  })

  it.each(SUPPORTED_LANGUAGES)('%s has no empty translations', (lang) => {
    const values = flattenKeys(resources[lang].common).map((key) =>
      key.split('.').reduce<unknown>((acc, part) => (acc as Record<string, unknown>)[part], resources[lang].common),
    )
    expect(values.every((value) => typeof value === 'string' && value.trim().length > 0)).toBe(true)
  })
})
