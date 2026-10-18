import { QueryClientProvider, type QueryClient } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { AppToaster } from '@/components/app-toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import { SessionProvider } from '@/features/auth'
import { PreferencesProvider } from '@/features/settings'
import i18n from '@/i18n'
import { createQueryClient } from '@/lib/query/query-client'
import { ThemeProvider } from '@/providers/theme'
import { ServicesContext } from '@/services/services-context'
import type { Services } from '@/services/services'
import { QueryCacheReset } from './query-cache-reset'

export function BaseProviders({ children }: { children: ReactNode }) {
  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <TooltipProvider>
          {children}
          <AppToaster />
        </TooltipProvider>
      </ThemeProvider>
    </I18nextProvider>
  )
}

type AppProvidersProps = {
  children: ReactNode
  services: Services
  queryClient?: QueryClient
}

export function AppProviders({ children, services, queryClient }: AppProvidersProps) {
  const [defaultClient] = useState(() => queryClient ?? createQueryClient())

  return (
    <ServicesContext value={services}>
      <QueryClientProvider client={defaultClient}>
        <SessionProvider>
          <QueryCacheReset>
            <PreferencesProvider>
              <BaseProviders>{children}</BaseProviders>
            </PreferencesProvider>
          </QueryCacheReset>
        </SessionProvider>
      </QueryClientProvider>
    </ServicesContext>
  )
}
