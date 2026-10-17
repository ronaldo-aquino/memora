import { CalendarClock, Layers, RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { HomeSection } from './home-section'

const STEPS = [
  { key: 'create', Icon: Layers },
  { key: 'study', Icon: RotateCcw },
  { key: 'schedule', Icon: CalendarClock },
] as const

export function HowItWorks() {
  const { t } = useTranslation()

  return (
    <HomeSection id="como-funciona" eyebrow={t('home.how.eyebrow')} title={t('home.how.title')}>
      <ol className="grid gap-5 md:grid-cols-3">
        {STEPS.map(({ key, Icon }, index) => (
          <li key={key} className="relative flex flex-col gap-4 rounded-2xl border bg-card p-6">
            <div className="flex items-center justify-between">
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="font-heading text-4xl font-semibold text-muted-foreground/30" aria-hidden="true">
                {index + 1}
              </span>
            </div>
            <h3 className="text-lg font-semibold">{t(`home.how.steps.${key}.title`)}</h3>
            <p className="text-[15px] text-muted-foreground">{t(`home.how.steps.${key}.description`)}</p>
          </li>
        ))}
      </ol>
    </HomeSection>
  )
}
