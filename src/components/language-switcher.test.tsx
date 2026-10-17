import { renderWithProviders, screen } from '@/test/render'
import { LanguageSwitcher } from './language-switcher'

describe('LanguageSwitcher', () => {
  it('switches the app language to English', async () => {
    const { user } = renderWithProviders(<LanguageSwitcher />)

    await user.click(screen.getByRole('button', { name: 'Idioma' }))
    await user.click(await screen.findByRole('menuitemradio', { name: 'English (US)' }))

    expect(await screen.findByRole('button', { name: 'Language' })).toBeInTheDocument()
  })
})
