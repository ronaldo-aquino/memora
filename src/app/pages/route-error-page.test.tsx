import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { ROUTES } from '@/config/routes'
import { createFakeServices } from '@/test/fake-services'
import { AppProviders } from '../providers'
import { RouteErrorPage } from './route-error-page'

function Broken(): never {
  throw new Error('render failed')
}

describe('RouteErrorPage', () => {
  it('reports the render error and offers a way back', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const services = createFakeServices()
    const router = createMemoryRouter(
      [
        { path: ROUTES.root, element: <p>início</p> },
        { path: '/broken', element: <Broken />, errorElement: <RouteErrorPage /> },
      ],
      { initialEntries: ['/broken'] },
    )

    render(
      <AppProviders services={services}>
        <RouterProvider router={router} />
      </AppProviders>,
    )

    expect(await screen.findByRole('heading', { level: 1, name: 'Algo deu errado' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Recarregar a página' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voltar ao início' })).toHaveAttribute('href', ROUTES.root)
    expect(services.analytics.captureException).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'render failed' }),
      { source: 'route' },
    )
  })
})
