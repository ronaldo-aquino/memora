import { CircleAlert, MailWarning } from 'lucide-react'
import { Trans, useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useTranslateError } from '@/i18n/use-translate-error'
import type { useSignInForm } from '../hooks/use-sign-in-form'

type SignInAlertProps = Pick<ReturnType<typeof useSignInForm>, 'rootError' | 'unconfirmedEmail' | 'resend'>

export function SignInAlert({ rootError, unconfirmedEmail, resend }: SignInAlertProps) {
  const { t } = useTranslation()
  const translateError = useTranslateError()

  if (unconfirmedEmail) {
    return (
      <Alert className="border-primary/25 bg-accent text-accent-foreground">
        <MailWarning aria-hidden="true" />
        <AlertDescription className="flex flex-col items-start gap-2.5 text-accent-foreground">
          <p>
            <strong className="font-semibold">{t('signIn.unconfirmed.title')}</strong>{' '}
            <span>
              <Trans
                i18nKey="signIn.unconfirmed.description"
                values={{ email: unconfirmedEmail }}
                components={{ email: <strong className="font-semibold" /> }}
              />
            </span>
          </p>
          {resend.status === 'sent' ? (
            <p role="status" className="font-medium">
              {t('signIn.unconfirmed.resent', { email: unconfirmedEmail })}
            </p>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={resend.send}
              disabled={resend.status === 'sending'}
            >
              {t(resend.status === 'sending' ? 'signIn.unconfirmed.resending' : 'signIn.unconfirmed.resend')}
            </Button>
          )}
          {resend.status === 'error' && <p className="text-destructive">{translateError(resend.error)}</p>}
        </AlertDescription>
      </Alert>
    )
  }

  if (!rootError) return null

  return (
    <Alert variant="destructive" className="border-destructive/30 bg-destructive-soft">
      <CircleAlert aria-hidden="true" />
      <AlertDescription>
        <p>
          <strong className="font-semibold">{t('signIn.errorTitle')}</strong>{' '}
          <span>
            {rootError === 'errors.invalidCredentials' ? t('signIn.invalidCredentials') : translateError(rootError)}
          </span>
        </p>
      </AlertDescription>
    </Alert>
  )
}
