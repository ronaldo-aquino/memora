import { render, type RenderOptions } from '@testing-library/react'
import type { QueryClient } from '@tanstack/react-query'
import userEvent from '@testing-library/user-event'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter, type InitialEntry } from 'react-router'
import { AppProviders } from '@/app/providers'
import { createQueryClient } from '@/lib/query/query-client'
import type { Services } from '@/services/services'
import { createFakeServices } from './fake-services'

type WrapperOptions = {
  services?: Services
  route?: InitialEntry
  queryClient?: QueryClient
}

export function createWrapper({
  services = createFakeServices(),
  route = '/',
  queryClient = createQueryClient({ retry: false }),
}: WrapperOptions = {}) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <MemoryRouter initialEntries={[route]}>
        <AppProviders services={services} queryClient={queryClient}>
          {children}
        </AppProviders>
      </MemoryRouter>
    )
  }
}

type RenderWithProvidersOptions = Omit<RenderOptions, 'wrapper'> & WrapperOptions

export function renderWithProviders(
  ui: ReactElement,
  { services, route, queryClient, ...options }: RenderWithProvidersOptions = {},
) {
  return {
    user: userEvent.setup(),
    ...render(ui, { wrapper: createWrapper({ services, route, queryClient }), ...options }),
  }
}

export * from '@testing-library/react'
