import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'

export function FinalCta({ authenticated }: { authenticated: boolean }) {
  const { t } = useTranslation()

  return (
    <section className="px-4 pb-16 md:px-8 md:pb-24">
      <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-5 overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground md:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_0%,color-mix(in_oklch,var(--primary-foreground)_18%,transparent),transparent)]" />
        <h2 className="relative max-w-2xl font-heading text-3xl font-semibold tracking-tight text-balance md:text-[44px]">
          {t('home.finalCta.title')}
        </h2>
        <p className="relative max-w-xl text-lg opacity-85">{t('home.finalCta.description')}</p>
        <Button
          asChild
          size="lg"
          className="relative mt-2 h-13 gap-2 rounded-xl bg-primary-foreground px-6 text-base font-semibold text-primary hover:bg-primary-foreground/90 max-sm:w-full"
        >
          <Link to={authenticated ? ROUTES.dashboard : ROUTES.signUp}>
            {authenticated ? t('home.nav.openApp') : t('home.hero.primary')}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  )
}
