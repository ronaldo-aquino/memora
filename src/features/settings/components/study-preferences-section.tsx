import { CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { safeTrack } from '@/lib/analytics/safe-track'
import { useServices } from '@/services/use-services'
import { usePreferences } from '../preferences/use-preferences'
import { DAILY_GOAL_LIMITS, NEW_CARDS_LIMITS, type Preferences } from '../schemas/preferences-schema'
import { NumberSetting } from './number-setting'
import { SettingRow, SettingsSection } from './settings-section'

const SWITCH_CLASS =
  'h-7! w-11.5! [&_[data-slot=switch-thumb]]:size-5.5 [&_[data-slot=switch-thumb]]:data-checked:translate-x-[18px]'

export function StudyPreferencesSection() {
  const { t } = useTranslation()
  const { analytics } = useServices()
  const { status, preferences, update } = usePreferences()
  const unavailable = status === 'error'

  if (status === 'loading') {
    return (
      <SettingsSection title={t('settings.study.title')}>
        <div aria-busy="true" aria-label={t('settings.study.loading')} className="divide-y">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex items-center justify-between gap-4 px-5 py-4">
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-48 max-w-full rounded-md" />
                <Skeleton className="h-3.5 w-64 max-w-full rounded-md" />
              </div>
              <Skeleton className="h-11 w-24 shrink-0 rounded-[10px]" />
            </div>
          ))}
        </div>
      </SettingsSection>
    )
  }

  const save = (patch: Partial<Preferences>) => {
    void update(patch).then(() =>
      safeTrack(() => analytics.capture('preferences_updated', { field: Object.keys(patch)[0] ?? '' })),
    )
  }

  return (
    <SettingsSection title={t('settings.study.title')}>
      {unavailable && (
        <div className="px-5 py-3">
          <Alert className="border-warning/30 bg-warning-soft text-warning">
            <CircleAlert aria-hidden="true" />
            <AlertDescription className="text-warning">{t('errors.backendUnavailable')}</AlertDescription>
          </Alert>
        </div>
      )}
      <SettingRow
        label={t('settings.study.newCards')}
        description={t('settings.study.newCardsHint')}
        labelFor="pref-new-cards"
      >
        <NumberSetting
          key={preferences.newCardsPerDay}
          id="pref-new-cards"
          label={t('settings.study.newCards')}
          value={preferences.newCardsPerDay}
          {...NEW_CARDS_LIMITS}
          disabled={unavailable}
          onSave={(value) => save({ newCardsPerDay: value })}
        />
      </SettingRow>
      <SettingRow
        label={t('settings.study.dailyGoal')}
        description={t('settings.study.dailyGoalHint')}
        labelFor="pref-goal"
      >
        <NumberSetting
          key={preferences.dailyGoal}
          id="pref-goal"
          label={t('settings.study.dailyGoal')}
          value={preferences.dailyGoal}
          {...DAILY_GOAL_LIMITS}
          disabled={unavailable}
          onSave={(value) => save({ dailyGoal: value })}
        />
      </SettingRow>
      <SettingRow label={t('settings.study.showIntervals')} description={t('settings.study.showIntervalsHint')}>
        <Switch
          aria-label={t('settings.study.showIntervals')}
          checked={preferences.showIntervals}
          disabled={unavailable}
          onCheckedChange={(checked) => save({ showIntervals: checked })}
          className={SWITCH_CLASS}
        />
      </SettingRow>
      <SettingRow label={t('settings.study.flipAnimation')} description={t('settings.study.flipAnimationHint')}>
        <Switch
          aria-label={t('settings.study.flipAnimation')}
          checked={preferences.flipAnimation}
          disabled={unavailable}
          onCheckedChange={(checked) => save({ flipAnimation: checked })}
          className={SWITCH_CLASS}
        />
      </SettingRow>
    </SettingsSection>
  )
}
