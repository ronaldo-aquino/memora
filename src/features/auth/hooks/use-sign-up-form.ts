import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { ROUTES } from '@/config/routes'
import { safeTrack } from '@/lib/analytics/safe-track'
import { toAppError } from '@/lib/errors/app-error'
import { useServices } from '@/services/use-services'
import type { SignUpResult } from '../api/auth-repository'
import { getPasswordStrength } from '../lib/password-strength'
import { PASSWORD_MIN_LENGTH, signUpSchema, type SignUpValues } from '../schemas/sign-up-schema'

const DEFAULT_VALUES: SignUpValues = {
  fullName: '',
  email: '',
  password: '',
  confirmPassword: '',
  acceptTerms: false,
}

export function useSignUpForm() {
  const { auth, analytics } = useServices()
  const navigate = useNavigate()
  const [sentTo, setSentTo] = useState<string | null>(null)

  const form = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema), defaultValues: DEFAULT_VALUES })
  const [password, confirmPassword] = useWatch({ control: form.control, name: ['password', 'confirmPassword'] })

  const handleSubmit = form.handleSubmit(async ({ fullName, email, password }) => {
    let result: SignUpResult
    try {
      result = await auth.signUp({ fullName, email, password })
    } catch (error) {
      const { code } = toAppError(error)
      safeTrack(() => analytics.capture('sign_up_failed', { reason: code }))
      form.setError('root', { message: code })
      return
    }

    safeTrack(() => {
      if (result.userId) analytics.identify(result.userId)
      analytics.capture('sign_up_succeeded', { needs_email_confirmation: result.needsEmailConfirmation })
    })

    if (result.needsEmailConfirmation) setSentTo(email)
    else navigate(ROUTES.welcome)
  })

  const editEmail = () => {
    form.reset({ ...DEFAULT_VALUES, fullName: form.getValues('fullName') })
    setSentTo(null)
  }

  return {
    form,
    handleSubmit,
    sentTo,
    editEmail,
    rootError: form.formState.errors.root?.message,
    passwordStrength: getPasswordStrength(password),
    passwordsMatch: Boolean(confirmPassword) && confirmPassword === password && password.length >= PASSWORD_MIN_LENGTH,
  }
}
