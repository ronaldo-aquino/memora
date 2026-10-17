import { render, screen } from '@testing-library/react'
import { BaseProviders } from './providers'
import { ConfigError } from './config-error'

describe('ConfigError', () => {
  it('explains the problem and shows the technical details', () => {
    render(
      <BaseProviders>
        <ConfigError error={new Error('VITE_SUPABASE_URL: Invalid URL')} />
      </BaseProviders>,
    )

    expect(screen.getByRole('heading', { name: 'Configuração incompleta' })).toBeInTheDocument()
    expect(screen.getByText(/\.env\.local/)).toBeInTheDocument()
    expect(screen.getByText('VITE_SUPABASE_URL: Invalid URL')).toBeInTheDocument()
  })
})
