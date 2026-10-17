import { Mail } from 'lucide-react'
import { renderWithProviders, screen } from '@/test/render'
import { IconInput } from './icon-input'

describe('IconInput', () => {
  it('renders an input with a decorative leading icon', async () => {
    const { user } = renderWithProviders(<IconInput icon={Mail} aria-label="E-mail" />)
    const input = screen.getByLabelText('E-mail')

    await user.type(input, 'maya')

    expect(input).toHaveValue('maya')
    expect(document.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})
