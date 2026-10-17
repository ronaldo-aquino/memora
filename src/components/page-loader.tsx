import { LoaderCircle } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function PageLoader() {
  const { t } = useTranslation()

  return (
    <div role="status" className="flex min-h-svh items-center justify-center bg-background text-muted-foreground">
      <LoaderCircle className="size-6 animate-spin" aria-hidden="true" />
      <span className="sr-only">{t('session.loading')}</span>
    </div>
  )
}
