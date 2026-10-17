import { Route, Routes } from 'react-router'
import { ROUTES } from '@/config/routes'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { renderWithProviders, screen, within } from '@/test/render'
import { HomePage } from './home-page'

function renderHome(services = createFakeServices()) {
  return renderWithProviders(
    <Routes>
      <Route path={ROUTES.root} element={<HomePage />} />
    </Routes>,
    { services, route: ROUTES.root },
  )
}

describe('HomePage', () => {
  it('explains the product and invites the visitor to sign up', async () => {
    renderHome()

    expect(screen.getByRole('heading', { level: 1, name: 'Lembre de tudo o que você estuda.' })).toBeInTheDocument()
    for (const name of ['Como funciona', 'Tudo o que você precisa para estudar', 'Por que funciona']) {
      expect(screen.getByRole('heading', { level: 2, name })).toBeInTheDocument()
    }
    expect(screen.getByRole('heading', { level: 3, name: 'Deixe o Memora agendar' })).toBeInTheDocument()

    const signUpLinks = await screen.findAllByRole('link', { name: 'Criar conta grátis' })
    expect(signUpLinks.length).toBeGreaterThanOrEqual(2)
    signUpLinks.forEach((link) => expect(link).toHaveAttribute('href', ROUTES.signUp))
    expect(screen.getByRole('link', { name: 'Já tenho conta' })).toHaveAttribute('href', ROUTES.login)
  })

  it('has a header with section links, log in and sign up', async () => {
    renderHome()
    const header = screen.getByRole('banner')

    expect(within(header).getByRole('link', { name: 'Como funciona' })).toHaveAttribute('href', '#como-funciona')
    expect(await within(header).findByRole('link', { name: 'Entrar' })).toHaveAttribute('href', ROUTES.login)
    expect(within(header).getByRole('link', { name: 'Criar conta' })).toHaveAttribute('href', ROUTES.signUp)
    expect(within(header).getByRole('button', { name: 'Idioma' })).toBeInTheDocument()
  })

  it('scrolls smoothly to a section from the header menu', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const { user } = renderHome()

    await user.click(within(screen.getByRole('banner')).getByRole('link', { name: 'Recursos' }))

    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
  })

  it('shows an English phrase with its Portuguese translation in the preview', () => {
    renderHome()

    expect(screen.getByText('How long have you been living here?')).toBeInTheDocument()
    expect(screen.getByText('Há quanto tempo você mora aqui?')).toBeInTheDocument()
    expect(screen.getByText('Inglês — Frases do dia a dia')).toBeInTheDocument()
  })

  it('links the terms and privacy pages in the footer', () => {
    renderHome()
    const footer = screen.getByRole('contentinfo')

    expect(within(footer).getByRole('link', { name: 'Termos de uso' })).toHaveAttribute('href', ROUTES.terms)
    expect(within(footer).getByRole('link', { name: 'Privacidade' })).toHaveAttribute('href', ROUTES.privacy)
  })

  it('takes a logged in visitor straight to the app', async () => {
    renderHome(createFakeServices({ user: FAKE_USER }))

    const openApp = await screen.findAllByRole('link', { name: 'Abrir o app' })
    openApp.forEach((link) => expect(link).toHaveAttribute('href', ROUTES.dashboard))
    expect(screen.queryByRole('link', { name: 'Entrar' })).not.toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Criar conta grátis' })).not.toBeInTheDocument()
  })

  it('switches to English', async () => {
    const { user } = renderHome()

    await user.click(screen.getByRole('button', { name: 'Idioma' }))
    await user.click(await screen.findByRole('menuitemradio', { name: /English/ }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Remember everything you study.' })).toBeInTheDocument()
  })
})
