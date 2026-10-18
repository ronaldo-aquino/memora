import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { deckRoute, ROUTES, studyDeckRoute } from '@/config/routes'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { createQueryClient } from '@/lib/query/query-client'
import { AppProviders } from './providers'
import { appRoutes } from './router'

function renderAt(path: string, services = createFakeServices()) {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  render(
    <AppProviders services={services} queryClient={createQueryClient({ retry: false })}>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return { router, services }
}

describe('app routes', () => {
  it('loads the dashboard summary once for the page and the sidebar', async () => {
    const { services } = renderAt(ROUTES.dashboard, createFakeServices({ user: FAKE_USER }))

    expect(await screen.findByText('128 cards pendentes')).toBeInTheDocument()
    expect(services.dashboard.getSummary).toHaveBeenCalledTimes(1)
  })

  it('wraps every route with the error page', () => {
    expect(appRoutes).toHaveLength(1)
    expect(appRoutes[0]?.errorElement).toBeTruthy()
  })

  it('renders the home page at the root', async () => {
    const { router } = renderAt(ROUTES.root)

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Lembre de tudo o que você estuda.' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(ROUTES.root)
  })

  it('renders the login page', async () => {
    renderAt(ROUTES.login)

    expect(await screen.findByRole('heading', { level: 1, name: 'Bem-vindo de volta' })).toBeInTheDocument()
  })

  it('renders the welcome page reached from the confirmation e-mail', async () => {
    renderAt(ROUTES.welcome)

    expect(await screen.findByRole('heading', { level: 1, name: 'E-mail confirmado!' })).toBeInTheDocument()
  })

  it('protects the dashboard', async () => {
    const { router } = renderAt(ROUTES.dashboard)

    expect(await screen.findByRole('heading', { level: 1, name: 'Bem-vindo de volta' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(ROUTES.login)
  })

  it('shows the dashboard inside the app shell to signed in users', async () => {
    renderAt(ROUTES.dashboard, createFakeServices({ user: FAKE_USER }))

    expect(await screen.findByRole('heading', { level: 1, name: /, Maya$/ })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Navegação principal' })).toBeInTheDocument()
  })

  it('sends the shell links to sections that are not built yet to the not found page', async () => {
    const { router } = renderAt('/nope', createFakeServices({ user: FAKE_USER }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/nope')
  })

  it('shows the settings inside the app shell, titled on mobile', async () => {
    renderAt(ROUTES.settings, createFakeServices({ user: FAKE_USER }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Configurações' })).toBeInTheDocument()
    expect(screen.getByText('Configurações', { selector: 'header span' })).toBeInTheDocument()
  })

  it('shows the decks page inside the app shell, titled on mobile', async () => {
    renderAt(ROUTES.decks, createFakeServices({ user: FAKE_USER }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Baralhos' })).toBeInTheDocument()
    expect(screen.getByText('Baralhos', { selector: 'header span' })).toBeInTheDocument()
  })

  it('shows the deck editor inside the app shell, with the deck in the mobile header', async () => {
    renderAt(deckRoute('es'), createFakeServices({ user: FAKE_USER }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Espanhol — Vocabulário essencial' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Espanhol — Vocabulário essencial', { selector: 'header span' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', ROUTES.decks)
  })

  it('starts studying the deck with the most due cards from the general study entry', async () => {
    const { router } = renderAt(ROUTES.study, createFakeServices({ user: FAKE_USER }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Espanhol — Vocabulário essencial' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(studyDeckRoute('es'))
  })

  it('protects the decks page', async () => {
    const { router } = renderAt(ROUTES.decks)

    expect(await screen.findByRole('heading', { level: 1, name: 'Bem-vindo de volta' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(ROUTES.login)
  })

  it('renders a translated not found page for routes not built yet (terms, forgot password)', async () => {
    renderAt(ROUTES.forgotPassword)

    expect(await screen.findByRole('heading', { level: 1, name: 'Página não encontrada' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', ROUTES.root)
  })
})
