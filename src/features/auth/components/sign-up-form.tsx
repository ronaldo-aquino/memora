import { Check, CircleAlert, LoaderCircle } from 'lucide-react'
import { Controller } from 'react-hook-form'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { PasswordInput } from '@/components/password-input'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { ROUTES } from '@/config/routes'
import { useTranslateError } from '@/i18n/use-translate-error'
import type { useSignUpForm } from '../hooks/use-sign-up-form'
import { PASSWORD_MIN_LENGTH } from '../schemas/sign-up-schema'
import { AuthHeader } from './auth-header'
import { FormError } from './form-error'
import { PasswordStrengthMeter } from './password-strength-meter'
import {
  AUTH_BUTTON_CLASS,
  AUTH_INPUT_CLASS,
  AUTH_INPUT_GROUP_CLASS,
  AUTH_LABEL_CLASS,
  AUTH_LINK_CLASS,
} from './styles'

type SignUpFormProps = Pick<
  ReturnType<typeof useSignUpForm>,
  'form' | 'handleSubmit' | 'rootError' | 'passwordStrength' | 'passwordsMatch'
>

const PASSWORD_HINT_ID = 'sign-up-password-hint'
const ERROR_PARAMS = { min: PASSWORD_MIN_LENGTH }

export function SignUpForm({ form, handleSubmit, rootError, passwordStrength, passwordsMatch }: SignUpFormProps) {
  const { t } = useTranslation()
  const translateError = useTranslateError()
  const { isSubmitting } = form.formState

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
      <AuthHeader title={t('signUp.title')} description={t('signUp.description')} />

      <Controller
        name="fullName"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel htmlFor="sign-up-name" className={AUTH_LABEL_CLASS}>
              {t('signUp.fullName')}
            </FieldLabel>
            <Input
              {...field}
              id="sign-up-name"
              autoComplete="name"
              placeholder={t('signUp.fullNamePlaceholder')}
              aria-invalid={fieldState.invalid}
              className={AUTH_INPUT_CLASS}
            />
            {fieldState.error && <FormError>{translateError(fieldState.error.message, ERROR_PARAMS)}</FormError>}
          </Field>
        )}
      />

      <Controller
        name="email"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel htmlFor="sign-up-email" className={AUTH_LABEL_CLASS}>
              {t('signUp.email')}
            </FieldLabel>
            <Input
              {...field}
              id="sign-up-email"
              type="email"
              autoComplete="email"
              placeholder={t('signUp.emailPlaceholder')}
              aria-invalid={fieldState.invalid}
              className={AUTH_INPUT_CLASS}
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
            <FieldLabel htmlFor="sign-up-password" className={AUTH_LABEL_CLASS}>
              {t('signUp.password')}
            </FieldLabel>
            <PasswordInput
              {...field}
              id="sign-up-password"
              autoComplete="new-password"
              placeholder={t('signUp.passwordPlaceholder')}
              aria-invalid={fieldState.invalid}
              aria-describedby={PASSWORD_HINT_ID}
              className={AUTH_INPUT_GROUP_CLASS}
            />
            <PasswordStrengthMeter strength={passwordStrength} hintId={PASSWORD_HINT_ID} />
            {fieldState.error && <FormError>{translateError(fieldState.error.message, ERROR_PARAMS)}</FormError>}
          </Field>
        )}
      />

      <Controller
        name="confirmPassword"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel htmlFor="sign-up-confirm-password" className={AUTH_LABEL_CLASS}>
              {t('signUp.confirmPassword')}
            </FieldLabel>
            <PasswordInput
              {...field}
              id="sign-up-confirm-password"
              autoComplete="new-password"
              placeholder={t('signUp.confirmPasswordPlaceholder')}
              aria-invalid={fieldState.invalid}
              className={AUTH_INPUT_GROUP_CLASS}
            />
            {fieldState.error ? (
              <FormError>{translateError(fieldState.error.message)}</FormError>
            ) : (
              passwordsMatch && (
                <p className="flex items-center gap-1.5 text-[13px] font-medium text-success">
                  <Check className="size-4 shrink-0" aria-hidden="true" />
                  {t('signUp.passwordsMatch')}
                </p>
              )
            )}
          </Field>
        )}
      />

      <Controller
        name="acceptTerms"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <div className="flex items-start gap-2.5">
              <Checkbox
                id="sign-up-terms"
                name={field.name}
                ref={field.ref}
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid}
                className="mt-0.5 size-4.5"
              />
              <FieldLabel htmlFor="sign-up-terms" className="block text-sm leading-normal font-normal">
                <Trans
                  i18nKey="signUp.terms"
                  components={{
                    terms: <Link to={ROUTES.terms} target="_blank" rel="noreferrer" className={AUTH_LINK_CLASS} />,
                    privacy: <Link to={ROUTES.privacy} target="_blank" rel="noreferrer" className={AUTH_LINK_CLASS} />,
                  }}
                />
              </FieldLabel>
            </div>
            {fieldState.error && <FormError>{translateError(fieldState.error.message)}</FormError>}
          </Field>
        )}
      />

      {rootError && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive-soft">
          <CircleAlert aria-hidden="true" />
          <AlertDescription>{translateError(rootError)}</AlertDescription>
        </Alert>
      )}

      <Button type="submit" size="lg" disabled={isSubmitting} className={AUTH_BUTTON_CLASS}>
        {isSubmitting && <LoaderCircle className="size-4.5 animate-spin" aria-hidden="true" />}
        {t(isSubmitting ? 'signUp.submitting' : 'signUp.submit')}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        {t('signUp.haveAccount')}{' '}
        <Link to={ROUTES.login} className={AUTH_LINK_CLASS}>
          {t('signUp.login')}
        </Link>
      </p>
    </form>
  )
}
