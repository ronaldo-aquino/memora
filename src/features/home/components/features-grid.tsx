import { BarChart3, Brain, Dumbbell, Keyboard, MonitorSmartphone, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { HomeSection } from './home-section'

const FEATURES = [
  { key: 'fsrs', Icon: Brain },
  { key: 'import', Icon: Upload },
  { key: 'progress', Icon: BarChart3 },
  { key: 'practice', Icon: Dumbbell },
  { key: 'keyboard', Icon: Keyboard },
  { key: 'anywhere', Icon: MonitorSmartphone },
] as const

export function FeaturesGrid() {
  const { t } = useTranslation()

  return (
    <HomeSection
      id="recursos"
      eyebrow={t('home.features.eyebrow')}
      title={t('home.features.title')}
      description={t('home.features.description')}
      className="bg-muted/40"
    >
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map(({ key, Icon }) => (
          <li key={key} className="flex flex-col gap-3 rounded-2xl border bg-card p-6">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <h3 className="text-[17px] font-semibold">{t(`home.features.items.${key}.title`)}</h3>
            <p className="text-[15px] text-muted-foreground">{t(`home.features.items.${key}.description`)}</p>
          </li>
        ))}
      </ul>
    </HomeSection>
  )
}
