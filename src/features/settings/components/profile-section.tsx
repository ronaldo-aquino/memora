import { zodResolver } from '@hookform/resolvers/zod'
import { CircleAlert, LoaderCircle } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useSession, type AuthUser } from '@/features/auth'
import { useTranslateError } from '@/i18n/use-translate-error'
import { safeTrack } from '@/lib/analytics/safe-track'
import { toAppError } from '@/lib/errors/app-error'
import { getInitials } from '@/lib/initials'
import { useServices } from '@/services/use-services'
import { FULL_NAME_MAX_LENGTH, profileSchema, type ProfileValues } from '../schemas/preferences-schema'
import { SettingsSection } from './settings-section'

const INPUT_CLASS = 'h-11.5 rounded-[10px] px-3.5 text-[15px] md:text-[15px]'

export function ProfileSection() {
  const { t } = useTranslation()
  const { user } = useSession()

  if (!user) {
    return (
      <SettingsSection title={t('settings.profile.title')}>
        <div className="flex items-center gap-4 p-5">
          <Skeleton className="size-14 rounded-full" />
          <Skeleton className="h-11.5 flex-1 rounded-[10px]" />
        </div>
      </SettingsSection>
    )
  }

  return <ProfileForm user={user} />
}

function ProfileForm({ user }: { user: AuthUser }) {
  const { t } = useTranslation()
  const translateError = useTranslateError()
  const { auth, analytics } = useServices()
  const fullName = user.fullName ?? ''
  const form = useForm<ProfileValues>({ resolver: zodResolver(profileSchema), defaultValues: { fullName } })
  const { isDirty, isSubmitting, errors } = form.formState

  useEffect(() => {
    form.reset({ fullName })
  }, [form, fullName])

  const save = form.handleSubmit(async (values) => {
    try {
      await auth.updateProfile(values)
    } catch (error) {
      form.setError('root', { message: toAppError(error).code })
      return
    }
    safeTrack(() => analytics.capture('profile_updated', {}))
    form.reset(values)
    toast.success(t('settings.profile.saved'))
  })

  return (
    <SettingsSection title={t('settings.profile.title')}>
      <form noValidate onSubmit={save}>
        <div className="flex flex-wrap items-center gap-4 p-5">
          <Avatar className="size-14">
            <AvatarFallback className="bg-accent text-lg font-bold text-accent-foreground">
              {getInitials(fullName || user.email)}
            </AvatarFallback>
          </Avatar>
          <div className="grid min-w-0 flex-[1_1_360px] gap-4 min-[700px]:grid-cols-2">
            <Controller
              name="fullName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="gap-2">
                  <FieldLabel htmlFor="profile-name" className="text-[13.5px] font-semibold">
                    {t('settings.profile.name')}
                  </FieldLabel>
                  <Input
                    {...field}
                    id="profile-name"
                    autoComplete="name"
                    maxLength={FULL_NAME_MAX_LENGTH}
                    aria-invalid={fieldState.invalid}
                    className={INPUT_CLASS}
                  />
                  {fieldState.error && (
                    <FieldError className="text-[13px] font-medium">
                      {translateError(fieldState.error.message, { max: FULL_NAME_MAX_LENGTH })}
                    </FieldError>
                  )}
                </Field>
              )}
            />
            <Field className="gap-2">
              <FieldLabel htmlFor="profile-email" className="text-[13.5px] font-semibold">
                {t('settings.profile.email')}
              </FieldLabel>
              <Input
                id="profile-email"
                type="email"
                readOnly
                value={user.email}
                aria-describedby="profile-email-hint"
                className={`${INPUT_CLASS} bg-muted text-muted-foreground`}
              />
              <span id="profile-email-hint" className="text-[12.5px] text-muted-foreground">
                {t('settings.profile.emailHint')}
              </span>
            </Field>
          </div>
        </div>
        {errors.root?.message && (
          <div className="px-5 pb-4">
            <Alert variant="destructive" className="border-destructive/30 bg-destructive-soft">
              <CircleAlert aria-hidden="true" />
              <AlertDescription>{translateError(errors.root.message)}</AlertDescription>
            </Alert>
          </div>
        )}
        <div className="flex justify-end border-t px-5 py-4">
          <Button
            type="submit"
            size="lg"
            disabled={!isDirty || isSubmitting}
            className="h-11 rounded-[10px] px-4.5 text-[14.5px] font-semibold max-[699px]:h-13 max-[699px]:w-full max-[699px]:rounded-xl max-[699px]:text-base"
          >
            {isSubmitting && <LoaderCircle className="animate-spin" aria-hidden="true" />}
            {t('settings.profile.save')}
          </Button>
        </div>
      </form>
    </SettingsSection>
  )
}
