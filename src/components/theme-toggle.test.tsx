import { renderWithProviders, screen } from '@/test/render'
import { ThemeToggle } from './theme-toggle'

describe('ThemeToggle', () => {
  it('switches to the dark theme', async () => {
    const { user } = renderWithProviders(<ThemeToggle />)

    await user.click(screen.getByRole('button', { name: 'Alternar tema' }))
    await user.click(await screen.findByRole('menuitemradio', { name: 'Escuro' }))

    expect(document.documentElement).toHaveClass('dark')
  })
})
