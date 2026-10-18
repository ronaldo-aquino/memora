import { Route, Routes } from 'react-router'
import { deckRoute, ROUTES } from '@/config/routes'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { renderWithProviders, screen, within } from '@/test/render'
import { AppShell } from './app-shell'

function renderShell(services = createFakeServices({ user: FAKE_USER })) {
  return renderWithProviders(
    <Routes>
      <Route element={<AppShell />}>
        <Route path={ROUTES.dashboard} element={<p>page content</p>} />
      </Route>
    </Routes>,
    { services, route: ROUTES.dashboard },
  )
}

describe('AppShell', () => {
  it('renders the page inside the shell', () => {
    renderShell()

    expect(screen.getByText('page content')).toBeInTheDocument()
  })

  it('links the main navigation to each section, marking the current one', async () => {
    renderShell()
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' })

    expect(within(nav).getByRole('link', { name: 'Dashboard' })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: 'Baralhos' })).toHaveAttribute('href', ROUTES.decks)
    expect(within(nav).getByRole('link', { name: 'Configurações' })).toHaveAttribute('href', ROUTES.settings)
    const study = within(nav).getByRole('link', { name: 'Estudar' })
    expect(study).toHaveAttribute('href', ROUTES.study)
    expect(await within(study).findByText('128')).toBeInTheDocument()
  })

  it('lists the recent decks with their due cards', async () => {
    renderShell()
    const recent = await screen.findByRole('list', { name: 'Baralhos recentes' })

    expect(within(recent).getAllByRole('link')).toHaveLength(5)
    const spanish = within(recent).getByRole('link', { name: /Espanhol — Vocabulário essencial/ })
    expect(spanish).toHaveAttribute('href', deckRoute('es'))
    expect(within(spanish).getByText('38')).toBeInTheDocument()
  })

  it('writes a streak of zero days in the plural', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    const summary = await services.dashboard.getSummary()
    services.dashboard.getSummary.mockResolvedValue({ ...summary, streakDays: 0 })
    renderShell(services)

    expect((await screen.findAllByText('0 dias seguidos')).length).toBeGreaterThan(0)
  })

  it('shows the streak and the signed in user, linking to the settings', async () => {
    renderShell()

    expect(await screen.findByText('23 dias seguidos')).toBeInTheDocument()
    expect(screen.getByText('46 de 80 revisões hoje')).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: /Maya Costa/ })).toHaveAttribute('href', ROUTES.settings)
  })

  it('has a mobile header and bottom navigation', async () => {
    renderShell()

    expect(screen.getByText('Hoje')).toBeInTheDocument()
    const bottomNav = screen.getByRole('navigation', { name: 'Navegação inferior' })
    expect(within(bottomNav).getByRole('link', { name: 'Início' })).toHaveAttribute('aria-current', 'page')
    expect(within(bottomNav).getByRole('link', { name: 'Estudar' })).toHaveAttribute('href', ROUTES.study)
    expect(within(bottomNav).getByRole('link', { name: 'Conta' })).toHaveAttribute('href', ROUTES.settings)
  })
})
