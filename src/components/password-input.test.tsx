import { renderWithProviders, screen } from '@/test/render'
import { PasswordInput } from './password-input'

describe('PasswordInput', () => {
  it('hides the value by default and toggles visibility', async () => {
    const { user } = renderWithProviders(<PasswordInput aria-label="Senha" />)
    const input = screen.getByLabelText('Senha')

    expect(input).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Mostrar senha' }))
    expect(input).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: 'Ocultar senha' }))
    expect(input).toHaveAttribute('type', 'password')
  })

  it('does not move the toggle on press', () => {
    renderWithProviders(<PasswordInput aria-label="Senha" />)
    const toggle = screen.getByRole('button', { name: 'Mostrar senha' })

    expect(toggle.className).not.toMatch(/(^|\s)-?translate-y-(1\/2|px)/)
    expect(toggle.className).not.toMatch(/active:not-aria-\[haspopup\]:translate-y-px/)
  })
})

describe('PasswordInput with icon', () => {
  it('renders a decorative leading icon', async () => {
    const { Lock } = await import('lucide-react')
    renderWithProviders(<PasswordInput icon={Lock} aria-label="Senha" />)

    expect(document.querySelectorAll('svg[aria-hidden="true"]').length).toBeGreaterThanOrEqual(2)
  })
})
