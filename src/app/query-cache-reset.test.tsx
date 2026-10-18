import { act, render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { createQueryClient } from '@/lib/query/query-client'
import { queryKeys } from '@/lib/query/query-keys'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { AppProviders } from './providers'

function renderApp(services = createFakeServices({ user: FAKE_USER })) {
  const queryClient = createQueryClient({ retry: false })
  render(
    <MemoryRouter>
      <AppProviders services={services} queryClient={queryClient}>
        <p>app</p>
      </AppProviders>
    </MemoryRouter>,
  )
  return { queryClient, services }
}

describe('query cache and the session', () => {
  it('forgets the cached data of a user who signs out', async () => {
    const { queryClient, services } = renderApp()
    await waitFor(() => expect(services.auth.getCurrentUser).toHaveBeenCalled())
    await act(async () => {})
    queryClient.setQueryData(queryKeys.deckList(), [{ id: 'private-deck' }])

    await act(() => services.auth.signOut())

    await waitFor(() => expect(queryClient.getQueryData(queryKeys.deckList())).toBeUndefined())
  })

  it('keeps the cache while the same user stays logged in', async () => {
    const { queryClient, services } = renderApp()
    await waitFor(() => expect(services.auth.getCurrentUser).toHaveBeenCalled())
    await act(async () => {})
    queryClient.setQueryData(queryKeys.deckList(), [{ id: 'my-deck' }])

    await act(() => services.auth.updateProfile({ fullName: 'Maya C.' }))

    expect(queryClient.getQueryData(queryKeys.deckList())).toEqual([{ id: 'my-deck' }])
  })
})
