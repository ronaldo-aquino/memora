import { Route, Routes } from 'react-router'
import { ROUTES } from '@/config/routes'
import { AppError } from '@/lib/errors/app-error'
import { createFakeServices } from '@/test/fake-services'
import { renderWithProviders, screen, within } from '@/test/render'
import { SignUpPage } from './sign-up-page'

function renderPage(services = createFakeServices()) {
  const view = renderWithProviders(
    <Routes>
      <Route path={ROUTES.signUp} element={<SignUpPage />} />
      <Route path={ROUTES.login} element={<p>login page</p>} />
    </Routes>,
    { services, route: ROUTES.signUp },
  )
  return { ...view, services }
}

async function fillValidForm(user: ReturnType<typeof renderPage>['user']) {
  await user.type(screen.getByLabelText('Nome completo'), 'Maya Costa')
  await user.type(screen.getByLabelText('E-mail'), 'maya@memora.app')
  await user.type(screen.getByLabelText('Senha'), 'segredo123')
  await user.type(screen.getByLabelText('Confirmar senha'), 'segredo123')
  await user.click(screen.getByRole('checkbox'))
}

describe('SignUpPage', () => {
  it('renders the form and the showcase in pt-BR', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Crie sua conta' })).toBeInTheDocument()
    expect(screen.getByText('Lembre o que você aprende — de vez.')).toBeInTheDocument()
    expect(screen.getByLabelText('Nome completo')).toHaveAttribute('placeholder', 'Maya Costa')
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Alternar tema' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Idioma' })).toBeInTheDocument()
  })

  it('links to the terms and privacy pages in a new tab', () => {
    renderPage()

    expect(screen.getByRole('link', { name: 'Termos de Uso' })).toHaveAttribute('href', ROUTES.terms)
    expect(screen.getByRole('link', { name: 'Política de Privacidade' })).toHaveAttribute('target', '_blank')
  })

  it('keeps the submit button enabled and shows every validation error on an empty submit', async () => {
    const { user, services } = renderPage()
    const submit = screen.getByRole('button', { name: 'Criar conta' })

    expect(submit).toBeEnabled()
    await user.click(submit)

    expect(await screen.findByText('Informe seu nome completo')).toBeInTheDocument()
    expect(screen.getByText('Informe seu e-mail')).toBeInTheDocument()
    expect(screen.getByText('Crie uma senha')).toBeInTheDocument()
    expect(screen.getByText('Confirme sua senha')).toBeInTheDocument()
    expect(screen.getByText('Aceite os termos para continuar')).toBeInTheDocument()
    expect(services.auth.signUp).not.toHaveBeenCalled()
  })

  it('updates the password strength and confirms matching passwords', async () => {
    const { user } = renderPage()

    expect(screen.getByText('—')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Senha'), 'Segredo123!')
    expect(screen.getByText('Forte')).toBeInTheDocument()

    await user.type(screen.getByLabelText('Confirmar senha'), 'Segredo123!')
    expect(screen.getByText('As senhas coincidem')).toBeInTheDocument()
  })

  it('shows the "check your e-mail" state after signing up, and can go back', async () => {
    const { user, services } = renderPage()

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(services.auth.signUp).toHaveBeenCalledWith({
      fullName: 'Maya Costa',
      email: 'maya@memora.app',
      password: 'segredo123',
    })
    const status = await screen.findByRole('status')
    expect(within(status).getByText('maya@memora.app')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Verifique seu e-mail' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Usar outro e-mail' }))
    expect(screen.getByLabelText('Nome completo')).toHaveValue('Maya Costa')
    expect(screen.getByLabelText('E-mail')).toHaveValue('')
  })

  it('shows a translated error when sign up fails', async () => {
    const services = createFakeServices()
    services.auth.signUp.mockRejectedValue(new AppError('errors.emailAlreadyRegistered'))
    const { user } = renderPage(services)

    await fillValidForm(user)
    await user.click(screen.getByRole('button', { name: 'Criar conta' }))

    expect(await screen.findByText('Já existe uma conta com este e-mail')).toBeInTheDocument()
  })

  it('navigates to the login page', async () => {
    const { user } = renderPage()

    await user.click(screen.getByRole('link', { name: 'Entrar' }))

    expect(screen.getByText('login page')).toBeInTheDocument()
  })
})
