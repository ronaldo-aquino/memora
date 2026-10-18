import { ROUTES, studyDeckRoute, deckRoute } from '@/config/routes'
import i18n from '@/i18n'
import { createFakeServices, FAKE_USER } from '@/test/fake-services'
import { act, renderWithProviders, screen, within } from '@/test/render'
import type { Deck } from '@/features/decks'
import { buildDashboardSummary } from '../lib/build-dashboard-summary'
import { DashboardPage } from './dashboard-page'

const realDeck = (overrides: Partial<Deck>): Deck => ({
  id: 'deck-1',
  title: 'Inglês — Frases',
  description: '',
  color: '#3346D3',
  cardCount: 0,
  dueCount: 0,
  mastery: 0,
  lastStudiedAt: null,
  ...overrides,
})

function renderWithDecks(decks: Deck[]) {
  const services = createFakeServices({ user: FAKE_USER })
  services.dashboard.getSummary.mockResolvedValue(buildDashboardSummary(decks, new Date(2026, 9, 17, 9, 0)))
  return renderPage(services)
}

function renderPage(services = createFakeServices({ user: FAKE_USER })) {
  return { ...renderWithProviders(<DashboardPage />, { services, route: ROUTES.dashboard }), services }
}

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 9, 17, 9, 0))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('before there is any review history', () => {
    it('welcomes a new user and invites them to create the first deck', async () => {
      const { user } = renderWithDecks([])

      expect(await screen.findByRole('heading', { level: 2, name: 'Crie seu primeiro baralho' })).toBeInTheDocument()
      expect(screen.queryByText('Começar revisões de hoje')).not.toBeInTheDocument()
      expect(screen.queryByRole('region', { name: 'Atividade semanal' })).not.toBeInTheDocument()
      expect(screen.queryByText('Total de flashcards')).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Criar primeiro baralho' }))
      expect(await screen.findByRole('dialog', { name: 'Criar novo baralho' })).toBeInTheDocument()
    })

    it('says everything is up to date when no card is due', async () => {
      renderWithDecks([realDeck({ cardCount: 0 })])

      expect(await screen.findByRole('heading', { level: 2, name: 'Tudo em dia!' })).toBeInTheDocument()
      expect(
        screen.getByText('Nenhum card para revisar agora. Adicione cards ou volte mais tarde.'),
      ).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Ver baralhos' })).toHaveAttribute('href', ROUTES.decks)
      expect(screen.queryByText('Começar revisões de hoje')).not.toBeInTheDocument()
    })

    it('invites to start a streak instead of mentioning a streak of zero days', async () => {
      renderWithDecks([realDeck({ cardCount: 3, dueCount: 3 })])

      expect(await screen.findByRole('heading', { level: 2, name: '3 cards pendentes' })).toBeInTheDocument()
      expect(
        screen.getByText('Cerca de 1 minuto em 1 baralho. Revise hoje para começar sua sequência.'),
      ).toBeInTheDocument()
      expect(screen.getByText('0 dias')).toBeInTheDocument()
    })

    it('explains the empty charts and lists instead of showing zeros', async () => {
      renderWithDecks([realDeck({ cardCount: 3, dueCount: 3 })])

      const weekly = await screen.findByRole('region', { name: 'Atividade semanal' })
      expect(within(weekly).getByText('Suas revisões dos últimos 7 dias aparecem aqui.')).toBeInTheDocument()
      expect(within(weekly).queryByText('vs. semana anterior')).not.toBeInTheDocument()

      const mastered = screen.getByRole('region', { name: 'Cards dominados' })
      expect(
        within(mastered).getByText('Os cards que você dominar aparecem aqui, semana a semana.'),
      ).toBeInTheDocument()
      expect(within(mastered).queryByText('+0')).not.toBeInTheDocument()

      const sessions = screen.getByRole('region', { name: 'Sessões recentes' })
      expect(
        within(sessions).getByText('Nenhuma sessão ainda. Suas sessões de estudo aparecem aqui.'),
      ).toBeInTheDocument()
      expect(within(sessions).queryByRole('table')).not.toBeInTheDocument()
    })
  })

  it('greets the signed in user with today’s date', async () => {
    renderPage()

    expect(await screen.findByRole('heading', { level: 1, name: 'Bom dia, Maya' })).toBeInTheDocument()
    expect(screen.getByText('Sábado, 17 de out.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Importar' })).not.toBeInTheDocument()
  })

  it('opens the create deck dialog from the header', async () => {
    const { user } = renderPage()

    await user.click(await screen.findByRole('button', { name: 'Novo baralho' }))

    expect(await screen.findByRole('dialog', { name: 'Criar novo baralho' })).toBeInTheDocument()
  })

  it('shows a loading state, then today’s reviews', async () => {
    renderPage()

    expect(screen.getByLabelText('Carregando seu painel')).toBeInTheDocument()
    const hero = await screen.findByRole('region', { name: 'Revisões de hoje' })
    expect(within(hero).getByRole('heading', { name: '128 cards pendentes' })).toBeInTheDocument()
    expect(
      within(hero).getByText('Cerca de 17 minutos em 6 baralhos. Revise hoje para manter sua sequência de 23 dias.'),
    ).toBeInTheDocument()
    expect(within(hero).getByRole('progressbar', { name: 'Progresso da meta diária' })).toBeInTheDocument()
    expect(within(hero).getByRole('link', { name: 'Começar revisões de hoje' })).toHaveAttribute('href', ROUTES.study)
    expect(within(hero).getByText('Começa com Espanhol — Vocabulário essencial · 38 pendentes')).toBeInTheDocument()
  })

  it('uses the daily goal from the settings', async () => {
    localStorage.setItem('memora:preferences', JSON.stringify({ dailyGoal: 50 }))
    renderPage()

    expect(await screen.findByText('92% da meta diária')).toBeInTheDocument()
  })

  it('shows the stat tiles', async () => {
    renderPage()

    expect(await screen.findByText('1.357')).toBeInTheDocument()
    expect(screen.getByText('Em 7 baralhos')).toBeInTheDocument()
    expect(screen.getByText('≈ 17 min para zerar')).toBeInTheDocument()
    expect(screen.getByText('57% da meta diária')).toBeInTheDocument()
    expect(screen.getByText('23 dias')).toBeInTheDocument()
    expect(screen.getByText('Recorde: 31 dias')).toBeInTheDocument()
    expect(screen.getByText('61h 20min')).toBeInTheDocument()
    expect(screen.getByText('4h 52min nesta semana')).toBeInTheDocument()
  })

  it('shows the activity, consistency and mastered cards charts', async () => {
    renderPage()

    const weekly = await screen.findByRole('region', { name: 'Atividade semanal' })
    expect(within(weekly).getByText('334 cards')).toBeInTheDocument()
    expect(within(weekly).getByText('↑ 12%')).toBeInTheDocument()
    expect(within(weekly).getByRole('img', { name: /Dom: 34.*Hoje: 46/ })).toBeInTheDocument()

    const consistency = screen.getByRole('region', { name: 'Consistência de estudo' })
    expect(within(consistency).getByText('89% dos dias')).toBeInTheDocument()
    expect(within(consistency).getByText('Estudou em 112 de 126 dias')).toBeInTheDocument()

    const mastered = screen.getByRole('region', { name: 'Cards dominados' })
    expect(within(mastered).getByText('802')).toBeInTheDocument()
    expect(within(mastered).getByText('+392')).toBeInTheDocument()
    expect(within(mastered).getByText('desde 29 de ago.')).toBeInTheDocument()
  })

  async function hoverConsistencyDay(
    user: ReturnType<typeof renderPage>['user'],
    pick: (days: HTMLCollection) => Element,
  ) {
    const consistency = await screen.findByRole('region', { name: 'Consistência de estudo' })
    await user.hover(pick(within(consistency).getByRole('img').children))
    return screen.findByRole('tooltip')
  }

  it('shows the date and the cards reviewed when hovering a consistency day', async () => {
    const { user } = renderPage()

    const tooltip = await hoverConsistencyDay(user, (days) => days[days.length - 1])

    expect(tooltip).toHaveTextContent('Sáb, 17 de out. — 46 cards')
  })

  it('tells when there were no reviews on a consistency day', async () => {
    const { user } = renderPage()

    const tooltip = await hoverConsistencyDay(user, (days) => days[3])

    expect(tooltip).toHaveTextContent(/— sem revisões$/)
  })

  it('lists the recent sessions', async () => {
    renderPage()

    const sessions = await screen.findByRole('region', { name: 'Sessões recentes' })
    const rows = within(sessions).getAllByRole('row')
    expect(rows).toHaveLength(6)
    expect(within(rows[1]).getByText('Espanhol — Vocabulário essencial')).toBeInTheDocument()
    expect(within(rows[1]).getByText('Hoje, 8:42')).toBeInTheDocument()
    expect(within(rows[1]).getByText('91%')).toBeInTheDocument()
    expect(within(rows[2]).getByText('Ontem, 21:15')).toBeInTheDocument()
    expect(within(rows[3]).getByText('Qua, 7:30')).toBeInTheDocument()
  })

  it('points out the decks that need attention', async () => {
    renderPage()

    const attention = await screen.findByRole('region', { name: 'Precisa de atenção' })
    expect(within(attention).getAllByRole('listitem')).toHaveLength(3)
    expect(within(attention).getByText('31 atrasados · sem estudar há 9 dias · 29% dominado')).toBeInTheDocument()
    expect(within(attention).getByText('6 atrasados · sem estudar há 2 semanas')).toBeInTheDocument()
    expect(within(attention).getByRole('link', { name: 'Revisar Química orgânica: reações' })).toHaveAttribute(
      'href',
      studyDeckRoute('chem'),
    )
    expect(
      within(attention).getByText(
        'Comece por Química orgânica: reações: resolver ele primeiro é o que mais ajuda na sua retenção esta semana.',
      ),
    ).toBeInTheDocument()
  })

  it('shows the progress of the most recent decks', async () => {
    renderPage()

    const progress = await screen.findByRole('region', { name: 'Progresso dos baralhos' })
    expect(within(progress).getAllByRole('progressbar')).toHaveLength(6)
    expect(within(progress).getByRole('link', { name: 'Espanhol — Vocabulário essencial' })).toHaveAttribute(
      'href',
      deckRoute('es'),
    )
    expect(within(progress).getByRole('link', { name: 'Todos os baralhos' })).toHaveAttribute('href', ROUTES.decks)
  })

  it('explains when the dashboard cannot be loaded', async () => {
    const services = createFakeServices({ user: FAKE_USER })
    services.dashboard.getSummary.mockRejectedValue(new Error('boom'))
    renderPage(services)

    expect(
      await screen.findByText('Não foi possível carregar seu painel. Tente novamente mais tarde.'),
    ).toBeInTheDocument()
  })

  it('follows the active language', async () => {
    renderPage()
    await screen.findByText('1.357')

    await act(() => i18n.changeLanguage('en-US'))

    expect(screen.getByRole('heading', { level: 1, name: 'Good morning, Maya' })).toBeInTheDocument()
    expect(screen.getByText('1,357')).toBeInTheDocument()
    expect(screen.getByText('Saturday, Oct 17')).toBeInTheDocument()
  })
})
