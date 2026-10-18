import { Route, Routes } from 'react-router'
import { ROUTES, practiceDeckRoute, studyDeckRoute } from '@/config/routes'
import { AppError } from '@/lib/errors/app-error'
import { createQueryClient } from '@/lib/query/query-client'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { renderWithProviders, screen, waitFor, within } from '@/test/render'
import { StudyPage } from './study-page'

function renderStudy(route = studyDeckRoute('es'), services = createFakeServices({ user: FAKE_USER })) {
  const view = renderWithProviders(
    <Routes>
      <Route path={ROUTES.studyDeck} element={<StudyPage />} />
      <Route path={ROUTES.dashboard} element={<p>dashboard page</p>} />
      <Route path={ROUTES.deckEditor} element={<p>deck editor</p>} />
    </Routes>,
    { services, route },
  )
  return { ...view, services }
}

const ratingButtons = () =>
  within(screen.getByRole('group', { name: 'Avalie quanto você lembrou' })).getAllByRole('button')

describe('StudyPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 9, 17, 9, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows a skeleton of the session while it loads', async () => {
    renderStudy()

    expect(screen.getByLabelText('Carregando sessão de estudo')).toHaveAttribute('aria-busy', 'true')
    expect(await screen.findByText('Card 1 de 10 · 00:00')).toBeInTheDocument()
  })

  it('always starts a session from fresh cards, even when they are cached', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    const queryClient = createQueryClient({ retry: false })
    const routes = (
      <Routes>
        <Route path={ROUTES.studyDeck} element={<StudyPage />} />
      </Routes>
    )
    const first = renderWithProviders(routes, { services, route: studyDeckRoute('es'), queryClient })
    expect(await screen.findByText('Card 1 de 10 · 00:00')).toBeInTheDocument()
    first.unmount()

    renderWithProviders(routes, { services, route: studyDeckRoute('es'), queryClient })

    expect(await screen.findByText('Card 1 de 10 · 00:00')).toBeInTheDocument()
    expect(services.cards.listCards).toHaveBeenCalledTimes(2)
  })

  it('shows the first card of the deck, full screen', async () => {
    renderStudy()

    expect(await screen.findByText('Card 1 de 10 · 00:00')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Espanhol — Vocabulário essencial' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Progresso da sessão' })).toBeInTheDocument()
    expect(screen.getByText('10 restantes')).toBeInTheDocument()
    expect(screen.getAllByText('la ventana').length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: 'Mostrar resposta' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Navegação principal' })).not.toBeInTheDocument()
  })

  it('reveals the answer and shows the FSRS intervals on each rating', async () => {
    const { user } = renderStudy()

    await user.click(await screen.findByRole('button', { name: 'Mostrar resposta' }))

    expect(ratingButtons()).toHaveLength(4)
    expect(screen.getByRole('button', { name: 'De novo, próxima revisão em 1 min (tecla 1)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bom, próxima revisão em 10 min (tecla 3)' })).toBeInTheDocument()
    expect(screen.getByText('Quanto você lembrou?')).toBeInTheDocument()
  })

  it('rates a card, saving the review and moving on', async () => {
    const { user, services } = renderStudy()
    await user.click(await screen.findByRole('button', { name: 'Mostrar resposta' }))

    await user.click(screen.getByRole('button', { name: /^Bom/ }))

    await waitFor(() =>
      expect(services.cards.saveReview).toHaveBeenCalledWith(
        expect.objectContaining({
          cardId: 'es-1',
          rating: 'good',
          kind: 'learning',
          schedule: expect.objectContaining({ state: 'learning' }),
        }),
      ),
    )
    expect(screen.getByText('Card 2 de 10 · 00:00')).toBeInTheDocument()
    expect(screen.getByText('Bom 1')).toBeInTheDocument()
    expect(screen.getAllByText('madrugar').length).toBeGreaterThan(0)
  })

  it('warns when a rating could not be saved and keeps the session going to the end', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    services.cards.saveReview.mockRejectedValue(new AppError('errors.network'))
    const { user } = renderStudy(studyDeckRoute('js'), services)

    await user.click(await screen.findByRole('button', { name: 'Mostrar resposta' }))
    await user.click(screen.getByRole('button', { name: /^Fácil/ }))

    expect(
      await screen.findByText(
        'Não foi possível salvar esta avaliação. Sem conexão com o servidor. Verifique sua internet',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('Card 2 de 2 · 00:00')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Mostrar resposta' }))
    await user.click(screen.getByRole('button', { name: /^Fácil/ }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Sessão concluída' })).toBeInTheDocument()
  })

  it('sends a forgotten card back to the end of the session', async () => {
    const { user } = renderStudy()
    await user.click(await screen.findByRole('button', { name: 'Mostrar resposta' }))

    await user.click(screen.getByRole('button', { name: /^De novo/ }))

    expect(await screen.findByText('Card 2 de 11 · 00:00')).toBeInTheDocument()
  })

  it('supports the keyboard: space reveals, numbers rate and P pauses', async () => {
    const { user } = renderStudy()
    await screen.findByText('Card 1 de 10 · 00:00')

    await user.keyboard(' ')
    expect(screen.getByRole('group', { name: 'Avalie quanto você lembrou' })).toBeInTheDocument()
    await user.keyboard('4')
    expect(await screen.findByText('Card 2 de 10 · 00:00')).toBeInTheDocument()
    expect(screen.getByText('Fácil 1')).toBeInTheDocument()

    await user.keyboard('p')
    expect(screen.getByRole('heading', { name: 'Sessão pausada' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Retomar' }))
    expect(screen.queryByRole('heading', { name: 'Sessão pausada' })).not.toBeInTheDocument()
  })

  it('completes the session with a summary and continues when cards are left', async () => {
    const { user } = renderStudy(studyDeckRoute('js'))
    for (let index = 0; index < 2; index += 1) {
      await user.click(await screen.findByRole('button', { name: 'Mostrar resposta' }))
      await user.click(screen.getByRole('button', { name: /^Fácil/ }))
    }

    expect(await screen.findByRole('heading', { level: 1, name: 'Sessão concluída' })).toBeInTheDocument()
    expect(
      screen.getByText('Você terminou Fundamentos de JavaScript. Boa memória — esses cards vão mais longe.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Cards revisados').previousSibling).toHaveTextContent('2')
    expect(screen.getByText('Acerto').previousSibling).toHaveTextContent('100%')
    expect(screen.getByRole('img', { name: 'Avaliações: 0 de novo, 0 difícil, 0 bom, 2 fácil.' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Continuar estudando' }))
    expect(await screen.findByRole('heading', { name: 'Tudo em dia!' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Praticar este baralho' })).toHaveAttribute('href', practiceDeckRoute('js'))
  })

  it('leaves right away when nothing was reviewed', async () => {
    const { user } = renderStudy()

    await user.click(await screen.findByRole('button', { name: 'Sair da sessão' }))

    expect(await screen.findByText('dashboard page')).toBeInTheDocument()
  })

  it('asks before ending a session in progress', async () => {
    const { user } = renderStudy()
    await user.click(await screen.findByRole('button', { name: 'Mostrar resposta' }))
    await user.click(screen.getByRole('button', { name: /^Bom/ }))

    await user.click(screen.getByRole('button', { name: 'Sair da sessão' }))
    const dialog = await screen.findByRole('alertdialog', { name: 'Encerrar a sessão antes?' })
    expect(dialog).toHaveTextContent('Você revisou 1 de 10 cards.')
    await user.click(within(dialog).getByRole('button', { name: 'Encerrar sessão' }))

    expect(await screen.findByText('dashboard page')).toBeInTheDocument()
    expect(await screen.findByText('Sessão salva · 1 card revisado')).toBeInTheDocument()
  })

  it('practices without changing the schedule', async () => {
    const { user, services } = renderStudy(practiceDeckRoute('geo'))

    expect(await screen.findByText('Treino — não altera a agenda')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Mostrar resposta' }))
    expect(screen.getByRole('button', { name: 'Bom (tecla 3)' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Bom (tecla 3)' }))

    await waitFor(() =>
      expect(services.cards.saveReview).toHaveBeenCalledWith(expect.objectContaining({ kind: 'practice' })),
    )
  })

  it('follows the study preferences: new cards per day and intervals', async () => {
    localStorage.setItem('memora:preferences', JSON.stringify({ newCardsPerDay: 3, showIntervals: false }))
    const { user } = renderStudy()

    expect(await screen.findByText('Card 1 de 3 · 00:00')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Mostrar resposta' }))
    expect(screen.getByRole('button', { name: 'Bom (tecla 3)' })).toBeInTheDocument()
  })

  it('invites to add cards when the deck is empty', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    const deck = await services.decks.createDeck({ title: 'Vazio', description: '' })
    renderStudy(studyDeckRoute(deck.id), services)

    expect(await screen.findByRole('heading', { name: 'Este baralho ainda não tem cards' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Adicionar cards' })).toBeInTheDocument()
  })
})
