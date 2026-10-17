import { useTranslation } from 'react-i18next'
import { StatusPage } from './status-page'

export function WelcomePage() {
  const { t } = useTranslation()
  return <StatusPage title={t('welcome.title')} description={t('welcome.description')} />
}
