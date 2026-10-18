import { AppError } from '@/lib/errors/app-error'
import { createQueryClient } from '@/lib/query/query-client'
import { queryKeys } from '@/lib/query/query-keys'
import { createFakeServices } from '@/test/fake-services'
import { Route, Routes } from 'react-router'
import { ROUTES } from '@/config/routes'
import { renderWithProviders, screen, waitFor } from '@/test/render'
import { CreateDeckDialog } from './create-deck-dialog'

function renderDialog(services = createFakeServices()) {
  return { ...renderWithProviders(<CreateDeckDialog />), services }
}

async function openDialog(user: ReturnType<typeof renderDialog>['user']) {
  await user.click(screen.getByRole('button', { name: 'Novo baralho' }))
  return screen.findByRole('dialog', { name: 'Criar novo baralho' })
}

describe('CreateDeckDialog', () => {
  it('refreshes the cached deck list and dashboard after creating a deck from anywhere', async () => {
    const queryClient = createQueryClient({ retry: false })
    queryClient.setQueryData(queryKeys.deckList(), [])
    queryClient.setQueryData(queryKeys.dashboardSummary(), {})
    const { user } = renderWithProviders(<CreateDeckDialog />, { queryClient })
    await openDialog(user)

    await user.type(screen.getByLabelText('Nome do baralho'), 'Inglês')
    await user.click(screen.getByRole('button', { name: 'Criar e adicionar cards' }))

    await waitFor(() => expect(queryClient.getQueryState(queryKeys.deckList())?.isInvalidated).toBe(true))
    expect(queryClient.getQueryState(queryKeys.dashboardSummary())?.isInvalidated).toBe(true)
  })

  it('opens the create deck form without a category field', async () => {
    const { user } = renderDialog()

    const dialog = await openDialog(user)

    expect(dialog).toHaveTextContent('Você vai adicionar os cards logo em seguida.')
    expect(screen.getByLabelText('Nome do baralho')).toHaveAttribute('placeholder', 'ex.: Português — Frases de viagem')
    expect(screen.getByLabelText('Descrição')).toHaveAttribute(
      'placeholder',
      'O que tem neste baralho e para que serve?',
    )
    expect(screen.getByText('Opcional')).toBeInTheDocument()
    expect(screen.queryByLabelText('Categoria')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Nome do baralho')).toHaveFocus()
  })

  it('requires a deck name', async () => {
    const services = createFakeServices()
    const { user } = renderWithProviders(<CreateDeckDialog />, { services })
    await openDialog(user)

    await user.click(screen.getByRole('button', { name: 'Criar e adicionar cards' }))

    expect(await screen.findByText('Dê um nome ao seu baralho')).toBeInTheDocument()
    expect(services.decks.createDeck).not.toHaveBeenCalled()
  })

  it('creates the deck, confirms with a toast and opens its editor to add cards', async () => {
    const services = createFakeServices()
    const { user } = renderWithProviders(
      <Routes>
        <Route path={ROUTES.dashboard} element={<CreateDeckDialog />} />
        <Route path={ROUTES.deckEditor} element={<p>deck editor</p>} />
      </Routes>,
      { services, route: ROUTES.dashboard },
    )
    await openDialog(user)

    await user.type(screen.getByLabelText('Nome do baralho'), 'Português — Frases de viagem')
    await user.type(screen.getByLabelText('Descrição'), 'Para a viagem a Lisboa')
    await user.click(screen.getByRole('button', { name: 'Criar e adicionar cards' }))

    expect(services.decks.createDeck).toHaveBeenCalledWith({
      title: 'Português — Frases de viagem',
      description: 'Para a viagem a Lisboa',
    })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByText('Baralho “Português — Frases de viagem” criado')).toBeInTheDocument()
    expect(await screen.findByText('deck editor')).toBeInTheDocument()
    expect(services.analytics.capture).toHaveBeenCalledWith('deck_created', {})
  })

  it('starts empty again the next time it opens', async () => {
    const { user } = renderDialog()
    await openDialog(user)
    await user.type(screen.getByLabelText('Nome do baralho'), 'Rascunho')

    await user.click(screen.getByRole('button', { name: 'Cancelar' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await openDialog(user)

    expect(screen.getByLabelText('Nome do baralho')).toHaveValue('')
  })

  it('can be closed with the close button', async () => {
    const { user } = renderDialog()
    await openDialog(user)

    await user.click(screen.getByRole('button', { name: 'Fechar' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('shows a translated error when the deck cannot be created', async () => {
    const services = createFakeServices()
    services.decks.createDeck.mockRejectedValue(new AppError('errors.network'))
    const { user } = renderWithProviders(<CreateDeckDialog />, { services })
    await openDialog(user)

    await user.type(screen.getByLabelText('Nome do baralho'), 'Química')
    await user.click(screen.getByRole('button', { name: 'Criar e adicionar cards' }))

    expect(await screen.findByText('Sem conexão com o servidor. Verifique sua internet')).toBeInTheDocument()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })
})
