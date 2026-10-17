import { useTranslation } from 'react-i18next'
import { Link, useRouteError } from 'react-router'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'
import { StatusPage } from './status-page'
import { useReportError } from './use-report-error'

export function RouteErrorPage() {
  const { t } = useTranslation()
  const error = useRouteError()
  useReportError(error, 'route')

  return (
    <StatusPage
      title={t('routeError.title')}
      description={t('routeError.description')}
      action={
        <div className="flex flex-col gap-3">
          <Button size="lg" className="h-13 w-full rounded-xl text-base" onClick={() => window.location.reload()}>
            {t('routeError.reload')}
          </Button>
          <Button asChild variant="outline" size="lg" className="h-13 w-full rounded-xl text-base">
            <Link to={ROUTES.root}>{t('routeError.back')}</Link>
          </Button>
        </div>
      }
    />
  )
}
