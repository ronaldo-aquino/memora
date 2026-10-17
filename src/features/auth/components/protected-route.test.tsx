import { Route, Routes, useLocation } from 'react-router'
import { ROUTES } from '@/config/routes'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { renderWithProviders, screen } from '@/test/render'
import { ProtectedRoute } from './protected-route'

function LoginProbe() {
  const location = useLocation()
  return <p>login page from {(location.state as { from?: string } | null)?.from}</p>
}

function renderAt(services = createFakeServices()) {
  return renderWithProviders(
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path={ROUTES.dashboard} element={<p>private content</p>} />
      </Route>
      <Route path={ROUTES.login} element={<LoginProbe />} />
    </Routes>,
    { services, route: ROUTES.dashboard },
  )
}

describe('ProtectedRoute', () => {
  it('shows a loading state while the session is restored', () => {
    renderAt()

    expect(screen.getByRole('status')).toHaveTextContent('Carregando…')
  })

  it('redirects guests to the login page, remembering where they were going', async () => {
    renderAt()

    expect(await screen.findByText(`login page from ${ROUTES.dashboard}`)).toBeInTheDocument()
  })

  it('renders the page for signed in users', async () => {
    renderAt(createFakeServices({ user: FAKE_USER }))

    expect(await screen.findByText('private content')).toBeInTheDocument()
  })
})
