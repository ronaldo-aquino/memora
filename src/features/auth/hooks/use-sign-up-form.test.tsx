import { act, renderHook } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import type { ReactNode } from 'react'
import { ROUTES } from '@/config/routes'
import { AppError } from '@/lib/errors/app-error'
import { createFakeServices } from '@/test/fake-services'
import { createWrapper, screen } from '@/test/render'
import { useSignUpForm } from './use-sign-up-form'

function setup() {
  const services = createFakeServices()
  const Providers = createWrapper({ services, route: ROUTES.signUp })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Providers>
      <Routes>
        <Route path={ROUTES.signUp} element={children} />
        <Route path={ROUTES.welcome} element={<p>welcome page</p>} />
      </Routes>
    </Providers>
  )
  const hook = renderHook(() => useSignUpForm(), { wrapper })
  return { ...hook, ...services }
}

type Form = ReturnType<typeof useSignUpForm>['form']

function fill(form: Form, values: Partial<Parameters<Form['reset']>[0]> = {}) {
  act(() => {
    const all = {
      fullName: 'Maya Costa',
      email: 'maya@memora.app',
      password: 'segredo123',
      confirmPassword: 'segredo123',
      acceptTerms: true,
      ...values,
    }
    for (const [key, value] of Object.entries(all)) form.setValue(key as keyof typeof all, value as never)
  })
}

describe('useSignUpForm', () => {
  it('starts empty, with terms unchecked', () => {
    const { result } = setup()

    expect(result.current.form.getValues()).toEqual({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    })
    expect(result.current.sentTo).toBeNull()
    expect(result.current.passwordStrength).toBe(0)
  })

  it('derives the password strength and whether both passwords match', () => {
    const { result } = setup()

    fill(result.current.form, { password: 'Segredo123!', confirmPassword: 'Segredo123!' })

    expect(result.current.passwordStrength).toBe(4)
    expect(result.current.passwordsMatch).toBe(true)
  })

  it('does not report a match for short passwords', () => {
    const { result } = setup()

    fill(result.current.form, { password: 'abc', confirmPassword: 'abc' })

    expect(result.current.passwordsMatch).toBe(false)
  })

  it('does not call the repository with invalid values', async () => {
    const { result, auth } = setup()

    await act(() => result.current.handleSubmit())

    expect(auth.signUp).not.toHaveBeenCalled()
    expect(result.current.form.getFieldState('acceptTerms').error?.message).toBe('validation.termsRequired')
  })

  it('signs up and shows the "check your e-mail" state', async () => {
    const { result, auth, analytics } = setup()
    fill(result.current.form)

    await act(() => result.current.handleSubmit())

    expect(auth.signUp).toHaveBeenCalledWith({
      fullName: 'Maya Costa',
      email: 'maya@memora.app',
      password: 'segredo123',
    })
    expect(result.current.sentTo).toBe('maya@memora.app')
    expect(analytics.identify).toHaveBeenCalledWith('user-1')
    expect(analytics.capture).toHaveBeenCalledWith('sign_up_succeeded', { needs_email_confirmation: true })
  })

  it('goes to the welcome page when no confirmation is needed', async () => {
    const { result, auth } = setup()
    auth.signUp.mockResolvedValue({ userId: 'user-1', needsEmailConfirmation: false })
    fill(result.current.form)

    await act(() => result.current.handleSubmit())

    expect(screen.getByText('welcome page')).toBeInTheDocument()
  })

  it('exposes failures as a root error key and tracks them', async () => {
    const { result, auth, analytics } = setup()
    auth.signUp.mockRejectedValue(new AppError('errors.emailAlreadyRegistered'))
    fill(result.current.form)

    await act(() => result.current.handleSubmit())

    expect(result.current.rootError).toBe('errors.emailAlreadyRegistered')
    expect(result.current.sentTo).toBeNull()
    expect(analytics.capture).toHaveBeenCalledWith('sign_up_failed', { reason: 'errors.emailAlreadyRegistered' })
  })

  it('goes back to the form to use another e-mail, keeping the name', async () => {
    const { result } = setup()
    fill(result.current.form)
    await act(() => result.current.handleSubmit())

    act(() => result.current.editEmail())

    expect(result.current.sentTo).toBeNull()
    expect(result.current.form.getValues()).toMatchObject({ fullName: 'Maya Costa', email: '', password: '' })
  })
})
