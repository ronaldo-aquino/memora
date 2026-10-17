import enUS from './locales/en-US/common.json'
import ptBR from './locales/pt-BR/common.json'
import type { Language } from './config'

export const DEFAULT_NAMESPACE = 'common'

export const resources = {
  'pt-BR': { common: ptBR },
  'en-US': { common: enUS },
} as const satisfies Record<Language, Record<typeof DEFAULT_NAMESPACE, unknown>>
