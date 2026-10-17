import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/app'
import { bootstrap } from '@/app/bootstrap'
import { ConfigError } from '@/app/config-error'
import { AppProviders, BaseProviders } from '@/app/providers'
import './index.css'

const result = bootstrap()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {result.ok ? (
      <AppProviders services={result.services}>
        <App />
      </AppProviders>
    ) : (
      <BaseProviders>
        <ConfigError error={result.error} />
      </BaseProviders>
    )}
  </StrictMode>,
)
