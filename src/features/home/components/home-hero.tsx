import { Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'
import { HeroPreview } from './hero-preview'
import { HomeCta } from './home-cta'

export function HomeHero({ authenticated }: { authenticated: boolean }) {
  const { t } = useTranslation()

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_60%_at_80%_20%,var(--accent),transparent)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-14 pb-16 md:px-8 md:pt-20 md:pb-24 lg:grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-[13px] font-semibold text-accent-foreground">
            <Sparkles className="size-3.5 text-primary" aria-hidden="true" />
            {t('home.hero.eyebrow')}
          </span>
          <h1 className="font-heading text-[42px] leading-[1.04] font-semibold tracking-tight text-balance sm:text-[56px] lg:text-[64px]">
            {t('home.hero.title')}
          </h1>
          <p className="max-w-xl text-lg text-pretty text-muted-foreground">{t('home.hero.description')}</p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <HomeCta authenticated={authenticated} className="max-sm:w-full" />
            {!authenticated && (
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-13 rounded-xl bg-card px-6 text-base font-semibold max-sm:w-full"
              >
                <Link to={ROUTES.login}>{t('home.hero.secondary')}</Link>
              </Button>
            )}
          </div>
          <p className="text-sm text-muted-foreground">{t('home.hero.note')}</p>
        </div>
        <HeroPreview />
      </div>
    </section>
  )
}
