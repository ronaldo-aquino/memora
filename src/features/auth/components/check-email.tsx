import { Mail } from 'lucide-react'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'
import { AuthHeader } from './auth-header'
import { AUTH_BUTTON_CLASS, AUTH_LINK_CLASS } from './styles'

type CheckEmailProps = {
  email: string
  onEditEmail: () => void
}

export function CheckEmail({ email, onEditEmail }: CheckEmailProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-4">
      <AuthHeader title={t('signUp.checkEmail.title')} />
      <Alert role="status" className="border-success/30 bg-success-soft text-success">
        <Mail aria-hidden="true" />
        <AlertDescription className="text-success">
          <Trans i18nKey="signUp.checkEmail.description" values={{ email }} components={{ email: <strong /> }} />
        </AlertDescription>
      </Alert>
      <p className="text-sm text-muted-foreground">{t('signUp.checkEmail.hint')}</p>
      <Button type="button" variant="outline" size="lg" onClick={onEditEmail} className={AUTH_BUTTON_CLASS}>
        {t('signUp.checkEmail.useAnotherEmail')}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {t('signUp.haveAccount')}{' '}
        <Link to={ROUTES.login} className={AUTH_LINK_CLASS}>
          {t('signUp.login')}
        </Link>
      </p>
    </div>
  )
}
