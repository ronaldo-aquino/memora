import { createNewSchedule } from '@/lib/scheduling/scheduler'
import type { AppSupabaseClient } from '@/lib/supabase/client'
import { createSupabaseCardsRepository } from './supabase-cards-repository'

const NOW = new Date('2026-10-18T12:00:00.000Z')
const DECK_ID = 'd1b2c3d4-0000-4000-8000-000000000001'

function row(id: string, front: string, back: string, createdAt: string) {
  return {
    id,
    deck_id: DECK_ID,
    front,
    back,
    created_at: createdAt,
    state: 'new',
    due: createdAt,
    stability: 0,
    difficulty: 0,
    scheduled_days: 0,
    learning_steps: 0,
    reps: 0,
    lapses: 0,
    last_review: null,
  }
}

function createQueryMock(response: unknown) {
  const query = {
    insert: vi.fn((_rows: unknown) => query),
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
    order: vi.fn().mockResolvedValue(response),
    single: vi.fn().mockResolvedValue(response),
  }
  const from = vi.fn(() => query)
  const client = { from } as unknown as AppSupabaseClient
  return { client, from, query }
}

const repository = (client: AppSupabaseClient) => createSupabaseCardsRepository(client, { now: () => NOW })

describe('createSupabaseCardsRepository.listCards', () => {
  it('lists the cards of a deck in the order they were added, with their FSRS state', async () => {
    const { client, from, query } = createQueryMock({
      data: [row('c1', 'hello', 'olá', '2026-10-18T10:00:00.000Z')],
      error: null,
    })

    const cards = await repository(client).listCards(DECK_ID)

    expect(from).toHaveBeenCalledWith('cards')
    expect(query.eq).toHaveBeenCalledWith('deck_id', DECK_ID)
    expect(query.order).toHaveBeenCalledWith('created_at', { ascending: true })
    expect(cards).toEqual([
      {
        id: 'c1',
        deckId: DECK_ID,
        front: 'hello',
        back: 'olá',
        createdAt: new Date('2026-10-18T10:00:00.000Z'),
        schedule: {
          state: 'new',
          due: new Date('2026-10-18T10:00:00.000Z'),
          stability: 0,
          difficulty: 0,
          scheduledDays: 0,
          learningSteps: 0,
          reps: 0,
          lapses: 0,
          lastReview: null,
        },
      },
    ])
  })

  it('returns no cards for an id that is not a valid deck id', async () => {
    const { client } = createQueryMock({ data: null, error: { code: '22P02', message: 'invalid input syntax' } })

    expect(await repository(client).listCards('es')).toEqual([])
  })

  it('throws a translated error when the cards cannot be loaded', async () => {
    const { client } = createQueryMock({ data: null, error: { code: '', message: 'TypeError: Failed to fetch' } })

    await expect(repository(client).listCards(DECK_ID)).rejects.toMatchObject({ code: 'errors.network' })
  })
})

describe('createSupabaseCardsRepository.createCard', () => {
  it('adds a card to the deck with a brand new FSRS schedule', async () => {
    const { client, query } = createQueryMock({
      data: row('c2', 'goodbye', 'tchau', NOW.toISOString()),
      error: null,
    })
    const schedule = createNewSchedule(NOW)

    const card = await repository(client).createCard(DECK_ID, { front: 'goodbye', back: 'tchau' })

    expect(query.insert).toHaveBeenCalledWith({
      deck_id: DECK_ID,
      front: 'goodbye',
      back: 'tchau',
      created_at: NOW.toISOString(),
      state: schedule.state,
      due: schedule.due.toISOString(),
      stability: schedule.stability,
      difficulty: schedule.difficulty,
      scheduled_days: schedule.scheduledDays,
      learning_steps: schedule.learningSteps,
      reps: schedule.reps,
      lapses: schedule.lapses,
      last_review: null,
    })
    expect(card).toMatchObject({ id: 'c2', deckId: DECK_ID, front: 'goodbye', schedule: { state: 'new' } })
  })

  it('refuses to add cards to a deck of someone else', async () => {
    const { client } = createQueryMock({ data: null, error: { code: '42501', message: 'row-level security' } })

    await expect(repository(client).createCard(DECK_ID, { front: 'a', back: 'b' })).rejects.toMatchObject({
      code: 'errors.forbidden',
    })
  })
})

describe('createSupabaseCardsRepository.importCards', () => {
  it('adds all cards at once, keeping the imported order', async () => {
    const { client, query } = createQueryMock({ data: null, error: null })
    const select = vi.fn().mockResolvedValue({
      data: [row('c4', 'two', 'dois', '2026-10-18T12:00:00.001Z'), row('c3', 'one', 'um', '2026-10-18T12:00:00.000Z')],
      error: null,
    })
    query.insert.mockReturnValue({ select } as never)

    const cards = await repository(client).importCards(DECK_ID, [
      { front: 'one', back: 'um' },
      { front: 'two', back: 'dois' },
    ])

    const inserted = query.insert.mock.calls[0]?.[0] as { front: string; created_at: string }[]
    expect(inserted.map((item) => [item.front, item.created_at])).toEqual([
      ['one', '2026-10-18T12:00:00.000Z'],
      ['two', '2026-10-18T12:00:00.001Z'],
    ])
    expect(cards.map((card) => card.front)).toEqual(['one', 'two'])
  })

  it('does nothing when there is nothing to import', async () => {
    const { client, from } = createQueryMock({ data: [], error: null })

    expect(await repository(client).importCards(DECK_ID, [])).toEqual([])
    expect(from).not.toHaveBeenCalled()
  })
})

describe('createSupabaseCardsRepository (not connected yet)', () => {
  it.each(['updateCard', 'duplicateCard', 'deleteCard', 'saveReview', 'listReviews'] as const)(
    '%s fails clearly',
    async (method) => {
      const { client } = createQueryMock({ data: null, error: null })
      const cards = repository(client) as unknown as Record<string, () => Promise<unknown>>

      await expect(cards[method]()).rejects.toMatchObject({ code: 'errors.backendUnavailable' })
    },
  )
})
