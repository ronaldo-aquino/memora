import { Layers, Plus, Sparkles, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { CreateDeckDialog } from '@/features/decks'

const STEPS = [
  { key: 'create', Icon: Layers },
  { key: 'add', Icon: Upload },
  { key: 'study', Icon: Sparkles },
] as const

export function DashboardWelcome() {
  const { t } = useTranslation()

  return (
    <section
      aria-labelledby="dashboard-welcome-title"
      className="flex flex-col gap-7 rounded-[20px] bg-showcase px-7.5 py-8 text-showcase-foreground"
    >
      <div className="flex max-w-150 flex-col gap-2">
        <p className="text-[13px] font-semibold text-showcase-accent">{t('dashboard.welcome.kicker')}</p>
        <h2
          id="dashboard-welcome-title"
          className="font-heading text-[34px] leading-[1.05] font-semibold tracking-tight min-[700px]:text-[40px]"
        >
          {t('dashboard.welcome.title')}
        </h2>
        <p className="text-[15px] text-showcase-muted">{t('dashboard.welcome.description')}</p>
      </div>
      <ol className="grid gap-3 min-[700px]:grid-cols-3">
        {STEPS.map(({ key, Icon }, index) => (
          <li key={key} className="flex items-start gap-3 rounded-2xl bg-showcase-foreground/6 p-4 text-[14px]">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-showcase-foreground/8 text-showcase-accent">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-showcase-foreground">{index + 1}.</strong>
              {t(`dashboard.welcome.steps.${key}`)}
            </span>
          </li>
        ))}
      </ol>
      <CreateDeckDialog
        trigger={
          <Button
            size="lg"
            className="h-13 self-start rounded-xl bg-showcase-card px-6 text-base font-semibold text-showcase-card-foreground hover:bg-showcase-tag max-[699px]:w-full"
          >
            <Plus aria-hidden="true" />
            {t('dashboard.welcome.action')}
          </Button>
        }
      />
    </section>
  )
}
