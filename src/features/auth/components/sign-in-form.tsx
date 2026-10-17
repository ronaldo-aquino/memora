import { LoaderCircle, Lock, Mail } from 'lucide-react'
import { Controller } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { IconInput } from '@/components/icon-input'
import { PasswordInput } from '@/components/password-input'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel } from '@/components/ui/field'
import { ROUTES } from '@/config/routes'
import { useTranslateError } from '@/i18n/use-translate-error'
import type { useSignInForm } from '../hooks/use-sign-in-form'
import { AuthHeader } from './auth-header'
import { FormError } from './form-error'
import { SignInAlert } from './sign-in-alert'
import { AUTH_BUTTON_CLASS, AUTH_INPUT_GROUP_CLASS, AUTH_LABEL_CLASS, AUTH_LINK_CLASS } from './styles'

type SignInFormProps = ReturnType<typeof useSignInForm>

export function SignInForm({ form, handleSubmit, rootError, unconfirmedEmail, resend }: SignInFormProps) {
  const { t } = useTranslation()
  const translateError = useTranslateError()
  const { isSubmitting } = form.formState

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <AuthHeader title={t('signIn.title')} description={t('signIn.description')} />

      <SignInAlert rootError={rootError} unconfirmedEmail={unconfirmedEmail} resend={resend} />

      <Controller
        name="email"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel htmlFor="sign-in-email" className={AUTH_LABEL_CLASS}>
              {t('signIn.email')}
            </FieldLabel>
            <IconInput
              {...field}
              icon={Mail}
              id="sign-in-email"
              type="email"
              autoComplete="email"
              placeholder={t('signIn.emailPlaceholder')}
              aria-invalid={fieldState.invalid}
              className={AUTH_INPUT_GROUP_CLASS}
            />
            {fieldState.error && <FormError>{translateError(fieldState.error.message)}</FormError>}
          </Field>
        )}
      />

      <Controller
        name="password"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <div className="flex items-center justify-between gap-2">
              <FieldLabel htmlFor="sign-in-password" className={AUTH_LABEL_CLASS}>
                {t('signIn.password')}
              </FieldLabel>
              <Link to={ROUTES.forgotPassword} className={`text-[13.5px] ${AUTH_LINK_CLASS}`}>
                {t('signIn.forgotPassword')}
              </Link>
            </div>
            <PasswordInput
              {...field}
              icon={Lock}
              id="sign-in-password"
              autoComplete="current-password"
              placeholder={t('signIn.passwordPlaceholder')}
              aria-invalid={fieldState.invalid}
              className={AUTH_INPUT_GROUP_CLASS}
            />
            {fieldState.error && <FormError>{translateError(fieldState.error.message)}</FormError>}
          </Field>
        )}
      />

      <Button type="submit" size="lg" disabled={isSubmitting} className={AUTH_BUTTON_CLASS}>
        {isSubmitting && <LoaderCircle className="size-4.5 animate-spin" aria-hidden="true" />}
        {t(isSubmitting ? 'signIn.submitting' : 'signIn.submit')}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {t('signIn.noAccount')}{' '}
        <Link to={ROUTES.signUp} className={AUTH_LINK_CLASS}>
          {t('signIn.createAccount')}
        </Link>
      </p>
    </form>
  )
}
