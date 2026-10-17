import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Route, Routes, type InitialEntry } from 'react-router'
import { ROUTES } from '@/config/routes'
import { AppError } from '@/lib/errors/app-error'
import { createFakeServices } from '@/test/fake-services'
import { createWrapper, screen } from '@/test/render'
import { useSignInForm } from './use-sign-in-form'

function setup(route: InitialEntry = ROUTES.login) {
  const services = createFakeServices()
  const Providers = createWrapper({ services, route })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Providers>
      <Routes>
        <Route path={ROUTES.login} element={children} />
        <Route path={ROUTES.dashboard} element={<p>dashboard page</p>} />
        <Route path="/decks" element={<p>decks page</p>} />
      </Routes>
    </Providers>
  )
  const hook = renderHook(() => useSignInForm(), { wrapper })
  return { ...hook, ...services }
}

function fill(form: ReturnType<typeof useSignInForm>['form'], password = 'segredo123') {
  act(() => {
    form.setValue('email', 'maya@memora.app')
    form.setValue('password', password)
  })
}

describe('useSignInForm', () => {
  it('starts empty', () => {
    const { result } = setup()

    expect(result.current.form.getValues()).toEqual({ email: '', password: '' })
    expect(result.current.rootError).toBeUndefined()
    expect(result.current.unconfirmedEmail).toBeNull()
  })

  it('does not call the repository with invalid values', async () => {
    const { result, auth } = setup()

    await act(() => result.current.handleSubmit())

    expect(auth.signInWithPassword).not.toHaveBeenCalled()
    expect(result.current.form.getFieldState('email').error?.message).toBe('validation.emailRequired')
  })

  it('signs in, tracks it and goes to the dashboard', async () => {
    const { result, auth, analytics } = setup()
    fill(result.current.form)

    await act(() => result.current.handleSubmit())

    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'maya@memora.app', password: 'segredo123' })
    expect(analytics.identify).toHaveBeenCalledWith('user-1')
    expect(analytics.capture).toHaveBeenCalledWith('sign_in_succeeded', {})
    expect(screen.getByText('dashboard page')).toBeInTheDocument()
  })

  it('goes back to the protected page the user was trying to open', async () => {
    const { result } = setup({ pathname: ROUTES.login, state: { from: '/decks' } })
    fill(result.current.form)

    await act(() => result.current.handleSubmit())

    expect(screen.getByText('decks page')).toBeInTheDocument()
  })

  it('exposes failures as a root error key and tracks them', async () => {
    const { result, auth, analytics } = setup()
    auth.signInWithPassword.mockRejectedValue(new AppError('errors.invalidCredentials'))
    fill(result.current.form)

    await act(() => result.current.handleSubmit())

    expect(result.current.rootError).toBe('errors.invalidCredentials')
    expect(result.current.unconfirmedEmail).toBeNull()
    expect(analytics.capture).toHaveBeenCalledWith('sign_in_failed', { reason: 'errors.invalidCredentials' })
  })

  it('offers to resend the confirmation e-mail when the account is not confirmed', async () => {
    const { result, auth, analytics } = setup()
    auth.signInWithPassword.mockRejectedValue(new AppError('errors.emailNotConfirmed'))
    fill(result.current.form)
    await act(() => result.current.handleSubmit())

    expect(result.current.unconfirmedEmail).toBe('maya@memora.app')
    expect(result.current.resend.status).toBe('idle')

    await act(() => result.current.resend.send())

    expect(auth.resendConfirmation).toHaveBeenCalledWith('maya@memora.app')
    expect(result.current.resend.status).toBe('sent')
    expect(analytics.capture).toHaveBeenCalledWith('confirmation_email_resent', {})
  })

  it('exposes resend failures', async () => {
    const { result, auth } = setup()
    auth.signInWithPassword.mockRejectedValue(new AppError('errors.emailNotConfirmed'))
    auth.resendConfirmation.mockRejectedValue(new AppError('errors.rateLimited'))
    fill(result.current.form)
    await act(() => result.current.handleSubmit())

    await act(() => result.current.resend.send())

    expect(result.current.resend).toMatchObject({ status: 'error', error: 'errors.rateLimited' })
  })

  it('clears the previous failure on a new attempt', async () => {
    const { result, auth } = setup()
    auth.signInWithPassword.mockRejectedValueOnce(new AppError('errors.emailNotConfirmed'))
    fill(result.current.form)
    await act(() => result.current.handleSubmit())

    await act(() => result.current.handleSubmit())

    expect(result.current.unconfirmedEmail).toBeNull()
    expect(screen.getByText('dashboard page')).toBeInTheDocument()
  })
})
