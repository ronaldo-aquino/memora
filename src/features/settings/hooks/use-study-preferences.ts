import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { useTranslateError } from '@/i18n/use-translate-error'
import { safeTrack } from '@/lib/analytics/safe-track'
import { toAppError } from '@/lib/errors/app-error'
import { useServices } from '@/services/use-services'
import { usePreferences } from '../preferences/use-preferences'
import type { Preferences } from '../schemas/preferences-schema'

export function useStudyPreferences() {
  const { t } = useTranslation()
  const translateError = useTranslateError()
  const { analytics } = useServices()
  const { status, preferences, update } = usePreferences()

  const save = async (patch: Partial<Preferences>) => {
    try {
      await update(patch)
    } catch (error) {
      toast.error(t('settings.study.saveFailed', { reason: translateError(toAppError(error).code) }))
      return
    }
    safeTrack(() => analytics.capture('preferences_updated', { field: Object.keys(patch)[0] ?? '' }))
  }

  return {
    status,
    preferences,
    unavailable: status === 'error',
    save: (patch: Partial<Preferences>) => void save(patch),
  }
}
