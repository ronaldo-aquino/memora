import { useTranslation } from 'react-i18next'
import { SUPPORTED_LANGUAGES, normalizeLanguage, type Language } from './config'

export function useLanguage() {
  const { i18n } = useTranslation()

  return {
    language: normalizeLanguage(i18n.resolvedLanguage),
    languages: SUPPORTED_LANGUAGES,
    changeLanguage: (language: Language) => i18n.changeLanguage(language),
  }
}
