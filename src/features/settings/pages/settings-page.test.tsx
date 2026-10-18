import { Route, Routes } from 'react-router'
import { ROUTES } from '@/config/routes'
import { AppError } from '@/lib/errors/app-error'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { renderWithProviders, screen, waitFor, within } from '@/test/render'
import { SettingsPage } from './settings-page'

function renderSettings(services = createFakeServices({ user: FAKE_USER })) {
  const view = renderWithProviders(
    <Routes>
      <Route path={ROUTES.settings} element={<SettingsPage />} />
      <Route path={ROUTES.login} element={<p>login page</p>} />
    </Routes>,
    { services, route: ROUTES.settings },
  )
  return { ...view, services }
}

describe('SettingsPage', () => {
  it('shows a skeleton of the study preferences while they load', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    let resolve: (value: Awaited<ReturnType<typeof services.preferences.getPreferences>>) => void = () => {}
    services.preferences.getPreferences.mockReturnValueOnce(new Promise((done) => (resolve = done)))
    renderSettings(services)
    const section = screen.getByRole('region', { name: 'Preferências de estudo' })

    expect(within(section).getByLabelText('Carregando preferências')).toHaveAttribute('aria-busy', 'true')
    expect(within(section).queryByRole('spinbutton')).not.toBeInTheDocument()

    resolve({ newCardsPerDay: 12, dailyGoal: 80, showIntervals: true, flipAnimation: true })

    expect(await within(section).findByRole('spinbutton', { name: 'Novos cards por dia' })).toHaveValue(12)
  })

  it('shows profile, appearance, study preferences and account, without notifications', async () => {
    renderSettings()

    expect(screen.getByRole('heading', { level: 1, name: 'Configurações' })).toBeInTheDocument()
    expect(screen.getByText('Seu perfil e como o Memora agenda seus estudos.')).toBeInTheDocument()
    for (const name of ['Perfil', 'Aparência', 'Preferências de estudo', 'Conta']) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument()
    }
    expect(screen.queryByText(/lembrete/i)).not.toBeInTheDocument()
    expect(await screen.findByLabelText('Nome')).toHaveValue('Maya Costa')
  })

  it('saves the name and shows the e-mail filled in but disabled', async () => {
    const { user, services } = renderSettings()
    const name = await screen.findByLabelText('Nome')
    const save = screen.getByRole('button', { name: 'Salvar perfil' })

    expect(screen.getByLabelText('E-mail')).toBeDisabled()
    expect(screen.queryByText('A troca de e-mail estará disponível em breve.')).not.toBeInTheDocument()
    expect(screen.getByLabelText('E-mail')).toHaveValue('maya@memora.app')
    expect(save).toBeDisabled()

    await user.clear(name)
    await user.type(name, 'Maya C.')
    expect(save).toBeEnabled()
    await user.click(save)

    expect(services.auth.updateProfile).toHaveBeenCalledWith({ fullName: 'Maya C.' })
    expect(await screen.findByText('Perfil salvo')).toBeInTheDocument()
    await waitFor(() => expect(save).toBeDisabled())
  })

  it('validates the name', async () => {
    const { user, services } = renderSettings()
    const name = await screen.findByLabelText('Nome')

    await user.clear(name)
    await user.type(name, 'M')
    await user.click(screen.getByRole('button', { name: 'Salvar perfil' }))

    expect(await screen.findByText('Informe seu nome completo')).toBeInTheDocument()
    expect(services.auth.updateProfile).not.toHaveBeenCalled()
  })

  it('shows a translated error when the profile cannot be saved', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    services.auth.updateProfile.mockRejectedValue(new AppError('errors.network'))
    const { user } = renderSettings(services)
    const name = await screen.findByLabelText('Nome')

    await user.type(name, '!')
    await user.click(screen.getByRole('button', { name: 'Salvar perfil' }))

    expect(await screen.findByText('Sem conexão com o servidor. Verifique sua internet')).toBeInTheDocument()
  })

  it('changes the language and the theme', async () => {
    const { user } = renderSettings()

    await user.click(screen.getByRole('combobox', { name: 'Tema' }))
    await user.click(await screen.findByRole('option', { name: 'Escuro' }))
    expect(document.documentElement).toHaveClass('dark')

    await user.click(screen.getByRole('combobox', { name: 'Idioma' }))
    await user.click(await screen.findByRole('option', { name: 'English (US)' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument()
  })

  it('saves the study preferences', async () => {
    const { user, services } = renderSettings()
    const newCards = await screen.findByRole('spinbutton', { name: 'Novos cards por dia' })

    await user.clear(newCards)
    await user.type(newCards, '10')
    await user.tab()
    await waitFor(() => expect(services.preferences.updatePreferences).toHaveBeenCalledWith({ newCardsPerDay: 10 }))

    await user.click(screen.getByRole('switch', { name: 'Mostrar os próximos intervalos nos botões de avaliação' }))
    await waitFor(() => expect(services.preferences.updatePreferences).toHaveBeenCalledWith({ showIntervals: false }))

    await user.click(screen.getByRole('switch', { name: 'Animação de virar o card' }))
    await waitFor(() => expect(services.preferences.updatePreferences).toHaveBeenCalledWith({ flipAnimation: false }))
  })

  it('rejects an invalid daily goal without saving it', async () => {
    const { user, services } = renderSettings()
    const goal = await screen.findByRole('spinbutton', { name: 'Meta diária de revisões' })

    await user.clear(goal)
    await user.type(goal, '0')
    await user.tab()

    expect(await screen.findByText('Use um número de 1 a 999')).toBeInTheDocument()
    expect(services.preferences.updatePreferences).not.toHaveBeenCalled()
  })

  it('explains when the study preferences could not be loaded', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    services.preferences.getPreferences.mockRejectedValue(new AppError('errors.network'))
    renderSettings(services)

    const section = screen.getByRole('region', { name: 'Preferências de estudo' })
    expect(
      await within(section).findByText('Não foi possível carregar suas preferências. Tente novamente mais tarde.'),
    ).toBeInTheDocument()
    expect(within(section).getByRole('spinbutton', { name: 'Novos cards por dia' })).toBeDisabled()
  })

  it('warns when a preference could not be saved and keeps the previous value', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    services.preferences.updatePreferences.mockRejectedValue(new AppError('errors.network'))
    const { user } = renderSettings(services)
    const intervals = await screen.findByRole('switch', {
      name: 'Mostrar os próximos intervalos nos botões de avaliação',
    })

    await user.click(intervals)

    expect(
      await screen.findByText(
        'Não foi possível salvar a preferência. Sem conexão com o servidor. Verifique sua internet',
      ),
    ).toBeInTheDocument()
    expect(intervals).toBeChecked()
  })

  it('signs out after confirming', async () => {
    const { user, services } = renderSettings()

    await user.click(screen.getByRole('button', { name: 'Sair' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Sair do Memora?' })
    await user.click(within(dialog).getByRole('button', { name: 'Sair' }))

    expect(services.auth.signOut).toHaveBeenCalled()
    expect(await screen.findByText('login page')).toBeInTheDocument()
  })
})
