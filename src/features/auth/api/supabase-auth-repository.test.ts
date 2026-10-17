import type { AppSupabaseClient } from '@/lib/supabase/client'
import { AppError } from '@/lib/errors/app-error'
import { createSupabaseAuthRepository } from './supabase-auth-repository'

function createClientMock(response: unknown) {
  const signInWithPassword = vi.fn().mockResolvedValue(response)
  const client = { auth: { signInWithPassword } } as unknown as AppSupabaseClient
  return { client, signInWithPassword }
}

const credentials = { email: 'ana@memora.app', password: '12345678' }

describe('createSupabaseAuthRepository', () => {
  it('signs in and maps the user', async () => {
    const { client, signInWithPassword } = createClientMock({
      data: { user: { id: 'user-1', email: 'ana@memora.app', user_metadata: {} } },
      error: null,
    })

    const user = await createSupabaseAuthRepository(client).signInWithPassword(credentials)

    expect(signInWithPassword).toHaveBeenCalledWith(credentials)
    expect(user).toEqual({ id: 'user-1', email: 'ana@memora.app', fullName: null })
  })

  it('throws an AppError when Supabase returns an error', async () => {
    const { client } = createClientMock({
      data: { user: null },
      error: { name: 'AuthApiError', code: 'invalid_credentials', status: 400 },
    })

    const promise = createSupabaseAuthRepository(client).signInWithPassword(credentials)

    await expect(promise).rejects.toBeInstanceOf(AppError)
    await expect(promise).rejects.toMatchObject({ code: 'errors.invalidCredentials' })
  })
})

describe('createSupabaseAuthRepository.signUp', () => {
  const input = { fullName: 'Maya Costa', email: 'maya@memora.app', password: 'segredo123' }

  function createSignUpClient(response: unknown) {
    const signUp = vi.fn().mockResolvedValue(response)
    const client = { auth: { signUp } } as unknown as AppSupabaseClient
    return { client, signUp }
  }

  it('sends the full name as metadata and the confirmation redirect', async () => {
    const { client, signUp } = createSignUpClient({
      data: { user: { id: 'user-1', email: 'maya@memora.app' }, session: null },
      error: null,
    })

    await createSupabaseAuthRepository(client, { emailRedirectTo: 'http://localhost:5173/welcome' }).signUp(input)

    expect(signUp).toHaveBeenCalledWith({
      email: 'maya@memora.app',
      password: 'segredo123',
      options: { data: { full_name: 'Maya Costa' }, emailRedirectTo: 'http://localhost:5173/welcome' },
    })
  })

  it('requires email confirmation when no session is returned', async () => {
    const { client } = createSignUpClient({
      data: { user: { id: 'user-1', email: 'maya@memora.app' }, session: null },
      error: null,
    })

    const result = await createSupabaseAuthRepository(client).signUp(input)

    expect(result).toEqual({ userId: 'user-1', needsEmailConfirmation: true })
  })

  it('does not require confirmation when a session is returned', async () => {
    const { client } = createSignUpClient({
      data: { user: { id: 'user-1' }, session: { access_token: 'token' } },
      error: null,
    })

    const result = await createSupabaseAuthRepository(client).signUp(input)

    expect(result.needsEmailConfirmation).toBe(false)
  })

  it('throws an AppError when Supabase returns an error', async () => {
    const { client } = createSignUpClient({
      data: { user: null, session: null },
      error: { name: 'AuthApiError', code: 'user_already_exists', status: 422 },
    })

    await expect(createSupabaseAuthRepository(client).signUp(input)).rejects.toMatchObject({
      code: 'errors.emailAlreadyRegistered',
    })
  })
})

describe('createSupabaseAuthRepository (session)', () => {
  const supabaseUser = { id: 'user-1', email: 'maya@memora.app', user_metadata: { full_name: 'Maya Costa' } }
  const appUser = { id: 'user-1', email: 'maya@memora.app', fullName: 'Maya Costa' }

  it('returns the current user from the stored session', async () => {
    const getSession = vi.fn().mockResolvedValue({ data: { session: { user: supabaseUser } }, error: null })
    const client = { auth: { getSession } } as unknown as AppSupabaseClient

    expect(await createSupabaseAuthRepository(client).getCurrentUser()).toEqual(appUser)
  })

  it('returns null when there is no session', async () => {
    const getSession = vi.fn().mockResolvedValue({ data: { session: null }, error: null })
    const client = { auth: { getSession } } as unknown as AppSupabaseClient

    expect(await createSupabaseAuthRepository(client).getCurrentUser()).toBeNull()
  })

  it('notifies auth changes and can unsubscribe', () => {
    const unsubscribe = vi.fn()
    let emit: (event: string, session: unknown) => void = () => {}
    const onAuthStateChange = vi.fn((callback) => {
      emit = callback
      return { data: { subscription: { unsubscribe } } }
    })
    const client = { auth: { onAuthStateChange } } as unknown as AppSupabaseClient
    const listener = vi.fn()

    const stop = createSupabaseAuthRepository(client).onAuthChange(listener)
    emit('SIGNED_IN', { user: supabaseUser })
    emit('SIGNED_OUT', null)
    stop()

    expect(listener).toHaveBeenNthCalledWith(1, appUser)
    expect(listener).toHaveBeenNthCalledWith(2, null)
    expect(unsubscribe).toHaveBeenCalled()
  })

  it('signs out', async () => {
    const signOut = vi.fn().mockResolvedValue({ error: null })
    const client = { auth: { signOut } } as unknown as AppSupabaseClient

    await createSupabaseAuthRepository(client).signOut()

    expect(signOut).toHaveBeenCalled()
  })

  it('resends the sign up confirmation e-mail with the same redirect', async () => {
    const resend = vi.fn().mockResolvedValue({ data: {}, error: null })
    const client = { auth: { resend } } as unknown as AppSupabaseClient

    await createSupabaseAuthRepository(client, { emailRedirectTo: 'http://localhost:5173/welcome' }).resendConfirmation(
      'maya@memora.app',
    )

    expect(resend).toHaveBeenCalledWith({
      type: 'signup',
      email: 'maya@memora.app',
      options: { emailRedirectTo: 'http://localhost:5173/welcome' },
    })
  })

  it('maps resend errors', async () => {
    const resend = vi.fn().mockResolvedValue({ data: {}, error: { code: 'over_email_send_rate_limit', status: 429 } })
    const client = { auth: { resend } } as unknown as AppSupabaseClient

    await expect(createSupabaseAuthRepository(client).resendConfirmation('maya@memora.app')).rejects.toMatchObject({
      code: 'errors.rateLimited',
    })
  })
})

describe('createSupabaseAuthRepository.updateProfile', () => {
  it('saves the full name in the user metadata', async () => {
    const updateUser = vi.fn().mockResolvedValue({
      data: { user: { id: 'user-1', email: 'maya@memora.app', user_metadata: { full_name: 'Maya C.' } } },
      error: null,
    })
    const client = { auth: { updateUser } } as unknown as AppSupabaseClient

    const user = await createSupabaseAuthRepository(client).updateProfile({ fullName: 'Maya C.' })

    expect(updateUser).toHaveBeenCalledWith({ data: { full_name: 'Maya C.' } })
    expect(user).toEqual({ id: 'user-1', email: 'maya@memora.app', fullName: 'Maya C.' })
  })
})
