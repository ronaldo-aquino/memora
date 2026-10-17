import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'
import { StatusPage } from './status-page'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <StatusPage
      title={t('notFound.title')}
      description={t('notFound.description')}
      action={
        <Button asChild size="lg" className="w-full">
          <Link to={ROUTES.root}>{t('notFound.back')}</Link>
        </Button>
      }
    />
  )
}
