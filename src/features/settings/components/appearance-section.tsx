import { useTranslation } from 'react-i18next'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { isSupportedLanguage } from '@/i18n/config'
import { useLanguage } from '@/i18n/use-language'
import { isTheme, THEMES, useTheme } from '@/providers/theme'
import { SettingRow, SettingsSection } from './settings-section'

const TRIGGER_CLASS = 'h-10! w-44 rounded-[10px] bg-card px-3.5 text-[14.5px] max-[699px]:h-11.5! max-[699px]:w-full'

export function AppearanceSection() {
  const { t } = useTranslation()
  const { language, languages, changeLanguage } = useLanguage()
  const { theme, setTheme } = useTheme()

  return (
    <SettingsSection title={t('settings.appearance.title')}>
      <SettingRow
        label={t('settings.appearance.language')}
        description={t('settings.appearance.languageHint')}
        stackOnMobile
      >
        <Select value={language} onValueChange={(value) => isSupportedLanguage(value) && void changeLanguage(value)}>
          <SelectTrigger aria-label={t('settings.appearance.language')} className={TRIGGER_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {languages.map((option) => (
              <SelectItem key={option} value={option}>
                {t(`language.${option}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>
      <SettingRow label={t('settings.appearance.theme')} description={t('settings.appearance.themeHint')} stackOnMobile>
        <Select value={theme} onValueChange={(value) => isTheme(value) && setTheme(value)}>
          <SelectTrigger aria-label={t('settings.appearance.theme')} className={TRIGGER_CLASS}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent position="popper" align="end">
            {THEMES.map((option) => (
              <SelectItem key={option} value={option}>
                {t(`theme.${option}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </SettingRow>
    </SettingsSection>
  )
}
