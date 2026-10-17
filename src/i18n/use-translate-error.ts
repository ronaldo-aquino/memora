import { useTranslation } from 'react-i18next'
import type ptBR from './locales/pt-BR/common.json'

export type TranslatableErrorKey = `validation.${keyof typeof ptBR.validation}` | `errors.${keyof typeof ptBR.errors}`

export function isTranslatableErrorKey(value: string | undefined): value is TranslatableErrorKey {
  return typeof value === 'string' && (value.startsWith('validation.') || value.startsWith('errors.'))
}

export function useTranslateError() {
  const { t } = useTranslation()

  return (message: string | undefined, params?: Record<string, unknown>) =>
    isTranslatableErrorKey(message) ? t(message, params) : t('errors.unexpected')
}
