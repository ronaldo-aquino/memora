import { useTranslation } from 'react-i18next'
import { AccountSection } from '../components/account-section'
import { AppearanceSection } from '../components/appearance-section'
import { ProfileSection } from '../components/profile-section'
import { StudyPreferencesSection } from '../components/study-preferences-section'

export function SettingsPage() {
  const { t } = useTranslation()

  return (
    <div className="mx-auto w-full max-w-310 px-4 pt-4 pb-26 min-[700px]:px-7 min-[700px]:pt-7 min-[700px]:pb-14 min-[1100px]:px-10 min-[1100px]:pt-8 min-[1100px]:pb-16">
      <div className="mb-4 min-[700px]:mb-6">
        <h1 className="font-heading text-3xl leading-tight font-semibold tracking-tight max-[699px]:sr-only">
          {t('settings.title')}
        </h1>
        <p className="mt-1.5 text-[15px] text-muted-foreground">{t('settings.subtitle')}</p>
      </div>
      <div className="flex max-w-195 flex-col gap-4">
        <ProfileSection />
        <AppearanceSection />
        <StudyPreferencesSection />
        <AccountSection />
      </div>
    </div>
  )
}
