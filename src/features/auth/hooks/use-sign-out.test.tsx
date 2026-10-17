import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Route, Routes } from 'react-router'
import { ROUTES } from '@/config/routes'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { createWrapper, screen } from '@/test/render'
import { useSignOut } from './use-sign-out'

describe('useSignOut', () => {
  it('signs out, resets analytics and goes to the login page', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    const Providers = createWrapper({ services, route: ROUTES.dashboard })
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Providers>
        <Routes>
          <Route path={ROUTES.dashboard} element={children} />
          <Route path={ROUTES.login} element={<p>login page</p>} />
        </Routes>
      </Providers>
    )
    const { result } = renderHook(() => useSignOut(), { wrapper })

    await act(() => result.current())

    expect(services.auth.signOut).toHaveBeenCalled()
    expect(services.analytics.reset).toHaveBeenCalled()
    expect(screen.getByText('login page')).toBeInTheDocument()
  })
})
