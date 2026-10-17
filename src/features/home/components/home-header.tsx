import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { AppPreferences } from '@/components/app-preferences'
import { BrandLogo } from '@/components/brand-logo'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'
import { useMediaQuery } from '@/hooks/use-media-query'
import { HOME_SECTIONS } from '../lib/home-sections'
import { scrollToSection } from '../lib/scroll-to-section'

export function HomeHeader({ authenticated }: { authenticated: boolean }) {
  const { t } = useTranslation()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 md:px-8">
        <Link to={ROUTES.root} aria-label={t('app.name')}>
          <BrandLogo />
        </Link>
        <nav aria-label={t('home.nav.label')} className="hidden items-center gap-1 md:flex">
          {HOME_SECTIONS.map(({ id, labelKey }) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(event) => {
                if (scrollToSection(id, { reducedMotion })) event.preventDefault()
              }}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {t(labelKey)}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <AppPreferences className="max-[480px]:hidden" />
          {authenticated ? (
            <Button asChild className="h-9 rounded-lg px-4 font-semibold">
              <Link to={ROUTES.dashboard}>{t('home.nav.openApp')}</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" className="h-9 rounded-lg px-3 font-semibold">
                <Link to={ROUTES.login}>{t('home.nav.signIn')}</Link>
              </Button>
              <Button asChild className="h-9 rounded-lg px-4 font-semibold">
                <Link to={ROUTES.signUp}>{t('home.nav.signUp')}</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
