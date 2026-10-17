import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement, ReactNode } from 'react'
import { MemoryRouter, type InitialEntry } from 'react-router'
import { AppProviders } from '@/app/providers'
import type { Services } from '@/services/services'
import { createFakeServices } from './fake-services'

type WrapperOptions = {
  services?: Services
  route?: InitialEntry
}

export function createWrapper({ services = createFakeServices(), route = '/' }: WrapperOptions = {}) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return (
      <MemoryRouter initialEntries={[route]}>
        <AppProviders services={services}>{children}</AppProviders>
      </MemoryRouter>
    )
  }
}

type RenderWithProvidersOptions = Omit<RenderOptions, 'wrapper'> & WrapperOptions

export function renderWithProviders(
  ui: ReactElement,
  { services, route, ...options }: RenderWithProvidersOptions = {},
) {
  return {
    user: userEvent.setup(),
    ...render(ui, { wrapper: createWrapper({ services, route }), ...options }),
  }
}

export * from '@testing-library/react'
