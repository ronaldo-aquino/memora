import { Route, Routes } from 'react-router'
import { ROUTES } from '@/config/routes'
import { AppError } from '@/lib/errors/app-error'
import { createFakeServices } from '@/test/fake-services'
import { renderWithProviders, screen, within } from '@/test/render'
import { SignInPage } from './sign-in-page'

function renderPage(services = createFakeServices()) {
  const view = renderWithProviders(
    <Routes>
      <Route path={ROUTES.login} element={<SignInPage />} />
      <Route path={ROUTES.signUp} element={<p>sign up page</p>} />
      <Route path={ROUTES.dashboard} element={<p>dashboard page</p>} />
    </Routes>,
    { services, route: ROUTES.login },
  )
  return { ...view, services }
}

async function submit(user: ReturnType<typeof renderPage>['user'], password = 'segredo123') {
  await user.type(screen.getByLabelText('E-mail'), 'maya@memora.app')
  await user.type(screen.getByLabelText('Senha'), password)
  await user.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('SignInPage', () => {
  it('renders the form in pt-BR', () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Bem-vindo de volta' })).toBeInTheDocument()
    expect(screen.getByText('Entre para continuar as revisões de hoje.')).toBeInTheDocument()
    expect(screen.getByLabelText('E-mail')).toHaveAttribute('placeholder', 'voce@exemplo.com')
    expect(screen.getByLabelText('Senha')).toHaveAttribute('placeholder', 'Sua senha')
    expect(screen.getByRole('link', { name: 'Esqueceu a senha?' })).toHaveAttribute('href', ROUTES.forgotPassword)
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
  })

  it('shows validation errors on an empty submit', async () => {
    const { user, services } = renderPage()

    await user.click(screen.getByRole('button', { name: 'Entrar' }))

    expect(await screen.findByText('Informe seu e-mail')).toBeInTheDocument()
    expect(screen.getByText('Informe sua senha')).toBeInTheDocument()
    expect(services.auth.signInWithPassword).not.toHaveBeenCalled()
  })

  it('goes to the dashboard after signing in', async () => {
    const { user } = renderPage()

    await submit(user)

    expect(await screen.findByText('dashboard page')).toBeInTheDocument()
  })

  it('explains wrong credentials', async () => {
    const services = createFakeServices()
    services.auth.signInWithPassword.mockRejectedValue(new AppError('errors.invalidCredentials'))
    const { user } = renderPage(services)

    await submit(user)

    const title = await screen.findByText('Não foi possível entrar.')
    const alert = title.closest('[role="alert"]') as HTMLElement
    expect(
      within(alert).getByText(
        'Esse e-mail e senha não conferem. Verifique se há erros de digitação ou redefina sua senha.',
      ),
    ).toBeInTheDocument()
  })

  it('shows other failures translated', async () => {
    const services = createFakeServices()
    services.auth.signInWithPassword.mockRejectedValue(new AppError('errors.network'))
    const { user } = renderPage(services)

    await submit(user)

    expect(await screen.findByText('Sem conexão com o servidor. Verifique sua internet')).toBeInTheDocument()
  })

  it('lets an unconfirmed account resend the confirmation e-mail', async () => {
    const services = createFakeServices()
    services.auth.signInWithPassword.mockRejectedValue(new AppError('errors.emailNotConfirmed'))
    const { user } = renderPage(services)

    await submit(user)
    expect(await screen.findByText('Confirme seu e-mail.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Reenviar e-mail de confirmação' }))

    expect(services.auth.resendConfirmation).toHaveBeenCalledWith('maya@memora.app')
    expect(await screen.findByText('Enviamos um novo link para maya@memora.app.')).toBeInTheDocument()
  })

  it('navigates to the sign up page', async () => {
    const { user } = renderPage()

    await user.click(screen.getByRole('link', { name: 'Criar conta' }))

    expect(screen.getByText('sign up page')).toBeInTheDocument()
  })
})
