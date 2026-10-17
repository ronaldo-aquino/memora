import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { BrandLogo } from '@/components/brand-logo'
import { ROUTES } from '@/config/routes'

const CURRENT_YEAR = new Date().getFullYear()

const LINK_CLASS = 'text-sm text-muted-foreground transition-colors hover:text-foreground'

export function HomeFooter() {
  const { t } = useTranslation()

  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex flex-col gap-2">
          <BrandLogo />
          <p className="text-sm text-muted-foreground">{t('home.footer.tagline')}</p>
        </div>
        <div className="flex flex-col gap-3 md:items-end">
          <nav aria-label={t('home.footer.label')} className="flex gap-5">
            <Link to={ROUTES.terms} className={LINK_CLASS}>
              {t('home.footer.terms')}
            </Link>
            <Link to={ROUTES.privacy} className={LINK_CLASS}>
              {t('home.footer.privacy')}
            </Link>
          </nav>
          <p className="text-sm text-muted-foreground">{t('home.footer.copyright', { year: CURRENT_YEAR })}</p>
        </div>
      </div>
    </footer>
  )
}
