import { deckRoute, ROUTES, studyDeckRoute } from '@/config/routes'
import { createQueryClient } from '@/lib/query/query-client'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { renderWithProviders, screen, waitFor, within } from '@/test/render'
import { Route, Routes, useParams } from 'react-router'
import { DecksPage } from './decks-page'

function EditorProbe() {
  const { deckId } = useParams()
  return <p>editor of {deckId}</p>
}

function useDesktop() {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query) =>
      ({
        matches: query.includes('min-width'),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  )
}

function renderPage(services = createFakeServices({ user: FAKE_USER })) {
  return { ...renderWithProviders(<DecksPage />, { services, route: ROUTES.decks }), services }
}

const deckCards = () => screen.getAllByRole('article')
const titles = () => deckCards().map((card) => within(card).getByRole('heading').textContent)

describe('DecksPage', () => {
  it('shows the cached decks right away when coming back, without asking the server again', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    const queryClient = createQueryClient({ retry: false })
    const first = renderWithProviders(<DecksPage />, { services, route: ROUTES.decks, queryClient })
    expect(screen.getByLabelText('Carregando baralhos')).toHaveAttribute('aria-busy', 'true')
    expect(await screen.findByRole('heading', { name: 'Capitais do mundo' })).toBeInTheDocument()
    first.unmount()

    renderWithProviders(<DecksPage />, { services, route: ROUTES.decks, queryClient })

    expect(screen.getByRole('heading', { name: 'Capitais do mundo' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Carregando baralhos')).not.toBeInTheDocument()
    expect(services.decks.listDecks).toHaveBeenCalledTimes(1)
  })

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 9, 17, 9, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('summarizes the decks without an import button', async () => {
    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Baralhos' })).toBeInTheDocument()
    expect(await screen.findByText('7 baralhos · 1.357 cards · 128 pendentes hoje')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Importar/ })).not.toBeInTheDocument()
  })

  it('shows each deck as a card with its status and main action', async () => {
    renderPage()

    const spanish = await screen.findByRole('article', { name: 'Espanhol — Vocabulário essencial' })
    expect(
      within(spanish).getByText('As 1.000 palavras mais frequentes, cada uma com uma frase de exemplo.'),
    ).toBeInTheDocument()
    expect(within(spanish).getByText('38 pendentes')).toBeInTheDocument()
    expect(
      within(spanish).getByRole('progressbar', { name: 'Domínio de Espanhol — Vocabulário essencial' }),
    ).toBeInTheDocument()
    expect(within(spanish).getByText('Estudado hoje')).toBeInTheDocument()
    expect(within(spanish).getByRole('link', { name: 'Estudar' })).toHaveAttribute('href', studyDeckRoute('es'))
    expect(within(spanish).getByRole('link', { name: 'Espanhol — Vocabulário essencial' })).toHaveAttribute(
      'href',
      deckRoute('es'),
    )

    const capitals = screen.getByRole('article', { name: 'Capitais do mundo' })
    expect(within(capitals).getByText('Em dia')).toBeInTheDocument()
    expect(within(capitals).getByRole('link', { name: 'Praticar' })).toBeInTheDocument()
    expect(within(capitals).getByText('Há 3 dias')).toBeInTheDocument()

    expect(
      within(screen.getByRole('article', { name: 'Teoria musical básica' })).getByText('Há 2 semanas'),
    ).toBeInTheDocument()
  })

  it('filters the decks, showing how many match each filter', async () => {
    const { user } = renderPage()
    const filters = await screen.findByRole('group', { name: 'Filtrar baralhos' })

    expect(within(filters).getByRole('button', { name: 'Todos 7' })).toHaveAttribute('aria-pressed', 'true')
    await user.click(within(filters).getByRole('button', { name: 'Dominados 1' }))

    expect(titles()).toEqual(['Capitais do mundo'])
    expect(within(filters).getByRole('button', { name: 'Precisa de atenção 4' })).toBeInTheDocument()
    expect(within(filters).getByRole('button', { name: 'Não iniciados 0' })).toBeInTheDocument()
  })

  it('searches by title or description and can clear an empty result', async () => {
    const { user } = renderPage()
    const search = await screen.findByRole('searchbox', { name: 'Buscar baralhos' })

    await user.type(search, 'quimica')
    expect(titles()).toEqual(['Química orgânica: reações'])

    await user.clear(search)
    await user.type(search, 'zzz')
    expect(await screen.findByRole('heading', { name: 'Nenhum baralho encontrado' })).toBeInTheDocument()
    expect(screen.getByText('Nada corresponde a “zzz” com o filtro atual.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Limpar busca e filtros' }))
    expect(deckCards()).toHaveLength(7)
    expect(search).toHaveValue('')
  })

  it('sorts the decks', async () => {
    const { user } = renderPage()
    await screen.findAllByRole('article')

    expect(titles()[0]).toBe('Espanhol — Vocabulário essencial')
    await user.click(screen.getByRole('combobox', { name: 'Ordenar baralhos' }))
    await user.click(await screen.findByRole('option', { name: 'Ordenar: Mais cards' }))

    expect(titles()[0]).toBe('Espanhol — Vocabulário essencial')
    expect(titles()[1]).toBe('AWS Solutions Architect')

    await user.click(screen.getByRole('combobox', { name: 'Ordenar baralhos' }))
    await user.click(await screen.findByRole('option', { name: 'Ordenar: Nome (A–Z)' }))
    expect(titles()[0]).toBe('Anatomia humana: sistema esquelético')
  })

  it('switches to the list view on desktop and remembers it', async () => {
    useDesktop()
    const { user, unmount } = renderPage()
    await screen.findAllByRole('article')

    await user.click(screen.getByRole('radio', { name: 'Lista' }))

    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('row')).toHaveLength(8)
    expect(within(table).getByRole('columnheader', { name: 'Domínio' })).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()

    unmount()
    renderPage()
    expect(await screen.findByRole('table')).toBeInTheDocument()
  })

  it('always shows the cards on mobile', async () => {
    localStorage.setItem('memora:decks-view', 'list')
    renderPage()

    expect(await screen.findAllByRole('article')).toHaveLength(7)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.queryByRole('radio', { name: 'Lista' })).not.toBeInTheDocument()
  })

  it('creates a deck from the header and opens its editor', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    const { user } = renderWithProviders(
      <Routes>
        <Route path={ROUTES.decks} element={<DecksPage />} />
        <Route path={ROUTES.deckEditor} element={<EditorProbe />} />
      </Routes>,
      { services, route: ROUTES.decks },
    )
    await screen.findAllByRole('article')

    await user.click(screen.getAllByRole('button', { name: 'Novo baralho' })[0])
    await user.type(await screen.findByLabelText('Nome do baralho'), 'Português')
    await user.click(screen.getByRole('button', { name: 'Criar e adicionar cards' }))

    const created = (await services.decks.listDecks()).find((deck) => deck.title === 'Português')
    expect(await screen.findByText(`editor of ${created?.id}`)).toBeInTheDocument()
  })

  it('has a floating button to create a deck on mobile', async () => {
    const { user } = renderPage()
    await screen.findAllByRole('article')

    await user.click(screen.getByRole('button', { name: 'Criar novo baralho' }))

    expect(await screen.findByRole('dialog', { name: 'Criar novo baralho' })).toBeInTheDocument()
  })

  it('renames a deck from its menu', async () => {
    const { user, services } = renderPage()
    const spanish = await screen.findByRole('article', { name: 'Espanhol — Vocabulário essencial' })

    await user.click(within(spanish).getByRole('button', { name: 'Opções de Espanhol — Vocabulário essencial' }))
    expect(screen.getByRole('menuitem', { name: 'Estudar agora' })).toHaveAttribute('href', studyDeckRoute('es'))
    expect(screen.getByRole('menuitem', { name: 'Adicionar cards' })).toHaveAttribute('href', deckRoute('es'))
    expect(screen.queryByRole('menuitem', { name: /Importar/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('menuitem', { name: 'Renomear e editar' }))

    const dialog = await screen.findByRole('dialog', { name: 'Editar baralho' })
    const title = within(dialog).getByLabelText('Nome do baralho')
    expect(title).toHaveValue('Espanhol — Vocabulário essencial')
    await user.clear(title)
    await user.type(title, 'Espanhol')
    await user.click(within(dialog).getByRole('button', { name: 'Salvar alterações' }))

    expect(services.decks.updateDeck).toHaveBeenCalledWith('es', {
      title: 'Espanhol',
      description: 'As 1.000 palavras mais frequentes, cada uma com uma frase de exemplo.',
    })
    expect(await screen.findByRole('article', { name: 'Espanhol' })).toBeInTheDocument()
    expect(await screen.findByText('Alterações salvas')).toBeInTheDocument()
  })

  it('deletes a deck after confirming, with an undo', async () => {
    const { user, services } = renderPage()
    const chemistry = await screen.findByRole('article', { name: 'Química orgânica: reações' })

    await user.click(within(chemistry).getByRole('button', { name: 'Opções de Química orgânica: reações' }))
    await user.click(screen.getByRole('menuitem', { name: 'Excluir baralho' }))

    const confirm = await screen.findByRole('alertdialog', { name: 'Excluir “Química orgânica: reações”?' })
    expect(confirm).toHaveTextContent('Isso remove o baralho e seus 88 cards')
    await user.click(within(confirm).getByRole('button', { name: 'Excluir baralho' }))

    await waitFor(() =>
      expect(screen.queryByRole('article', { name: 'Química orgânica: reações' })).not.toBeInTheDocument(),
    )
    expect(services.decks.deleteDeck).toHaveBeenCalledWith('chem')
    expect(await screen.findByText('“Química orgânica: reações” excluído')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Desfazer' }))
    expect(await screen.findByRole('article', { name: 'Química orgânica: reações' })).toBeInTheDocument()
  })

  it('invites to create the first deck when there are none', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    services.decks.listDecks.mockResolvedValue([])
    renderPage(services)

    expect(await screen.findByRole('heading', { name: 'Nenhum baralho ainda' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Criar seu primeiro baralho' })).toBeInTheDocument()
  })
})
