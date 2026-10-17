import type { ReactNode } from 'react'
import { I18nextProvider } from 'react-i18next'
import { AppToaster } from '@/components/app-toaster'
import { TooltipProvider } from '@/components/ui/tooltip'
import { SessionProvider } from '@/features/auth'
import { PreferencesProvider } from '@/features/settings'
import i18n from '@/i18n'
import { ThemeProvider } from '@/providers/theme'
import { ServicesContext } from '@/services/services-context'
import type { Services } from '@/services/services'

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
}

export function AppProviders({ children, services }: AppProvidersProps) {
  return (
    <ServicesContext value={services}>
      <SessionProvider>
        <PreferencesProvider>
          <BaseProviders>{children}</BaseProviders>
        </PreferencesProvider>
      </SessionProvider>
    </ServicesContext>
  )
}
