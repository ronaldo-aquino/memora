import { renderWithProviders, screen } from '@/test/render'
import { PasswordStrengthMeter } from './password-strength-meter'

describe('PasswordStrengthMeter', () => {
  it('shows a dash when the password is empty', () => {
    renderWithProviders(<PasswordStrengthMeter strength={0} hintId="hint" />)

    expect(screen.getByText('—')).toBeInTheDocument()
    expect(screen.getByText('8+ caracteres, inclua um número')).toBeInTheDocument()
  })

  it('names the current strength level', () => {
    renderWithProviders(<PasswordStrengthMeter strength={3} hintId="hint" />)

    expect(screen.getByText('Boa')).toBeInTheDocument()
  })
})
