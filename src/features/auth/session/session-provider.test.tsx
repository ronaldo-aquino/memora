import { act, renderHook, waitFor } from '@testing-library/react'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { createWrapper } from '@/test/render'
import { useSession } from './use-session'

function setup(services = createFakeServices()) {
  const hook = renderHook(() => useSession(), { wrapper: createWrapper({ services }) })
  return { ...hook, services }
}

describe('SessionProvider / useSession', () => {
  it('starts loading and becomes unauthenticated without a stored session', async () => {
    const { result } = setup()

    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('unauthenticated'))
    expect(result.current.user).toBeNull()
  })

  it('restores the stored session', async () => {
    const { result } = setup(createFakeServices({ user: FAKE_USER }))

    await waitFor(() => expect(result.current.status).toBe('authenticated'))
    expect(result.current.user).toEqual(FAKE_USER)
  })

  it('follows sign in and sign out', async () => {
    const { result, services } = setup()
    await waitFor(() => expect(result.current.status).toBe('unauthenticated'))

    await act(() => services.auth.signInWithPassword({ email: 'maya@memora.app', password: 'x' }))
    expect(result.current.status).toBe('authenticated')

    await act(() => services.auth.signOut())
    expect(result.current.status).toBe('unauthenticated')
  })

  it('stops listening on unmount', async () => {
    const services = createFakeServices()
    const unsubscribe = vi.fn()
    services.auth.onAuthChange.mockReturnValue(unsubscribe)
    const { unmount, result } = setup(services)
    await waitFor(() => expect(result.current.status).toBe('unauthenticated'))

    unmount()

    expect(unsubscribe).toHaveBeenCalled()
  })
})
