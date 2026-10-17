import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate } from 'react-router'
import { ROUTES } from '@/config/routes'
import { safeTrack } from '@/lib/analytics/safe-track'
import { toAppError, type ErrorKey } from '@/lib/errors/app-error'
import { useServices } from '@/services/use-services'
import type { AuthUser } from '../api/auth-repository'
import type { RedirectState } from '../components/protected-route'
import { signInSchema, type SignInValues } from '../schemas/sign-in-schema'

type ResendState = { status: 'idle' | 'sending' | 'sent' } | { status: 'error'; error: ErrorKey }

export function useSignInForm() {
  const { auth, analytics } = useServices()
  const navigate = useNavigate()
  const location = useLocation()
  const [unconfirmedEmail, setUnconfirmedEmail] = useState<string | null>(null)
  const [resendState, setResendState] = useState<ResendState>({ status: 'idle' })

  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  })

  const handleSubmit = form.handleSubmit(async (values) => {
    setUnconfirmedEmail(null)
    setResendState({ status: 'idle' })

    let user: AuthUser
    try {
      user = await auth.signInWithPassword(values)
    } catch (error) {
      const { code } = toAppError(error)
      safeTrack(() => analytics.capture('sign_in_failed', { reason: code }))
      if (code === 'errors.emailNotConfirmed') setUnconfirmedEmail(values.email)
      form.setError('root', { message: code })
      return
    }

    safeTrack(() => {
      analytics.identify(user.id)
      analytics.capture('sign_in_succeeded', {})
    })
    const from = (location.state as RedirectState | null)?.from
    navigate(from ?? ROUTES.dashboard, { replace: true })
  })

  const sendConfirmation = async () => {
    if (!unconfirmedEmail) return
    setResendState({ status: 'sending' })
    try {
      await auth.resendConfirmation(unconfirmedEmail)
    } catch (error) {
      setResendState({ status: 'error', error: toAppError(error).code })
      return
    }
    setResendState({ status: 'sent' })
    safeTrack(() => analytics.capture('confirmation_email_resent', {}))
  }

  return {
    form,
    handleSubmit,
    rootError: form.formState.errors.root?.message,
    unconfirmedEmail,
    resend: { ...resendState, send: sendConfirmation },
  }
}
