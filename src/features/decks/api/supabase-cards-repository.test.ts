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
    update: vi.fn(() => query),
    delete: vi.fn(() => query),
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
    order: vi.fn().mockResolvedValue(response),
    single: vi.fn().mockResolvedValue(response),
  }
  const from = vi.fn(() => query)
  const rpc = vi.fn().mockResolvedValue(response)
  const client = { from, rpc } as unknown as AppSupabaseClient
  return { client, from, query, rpc }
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

describe('createSupabaseCardsRepository.saveReview', () => {
  const schedule = {
    state: 'review' as const,
    due: new Date('2026-10-21T12:00:00.000Z'),
    stability: 3.2,
    difficulty: 5.1,
    scheduledDays: 3,
    learningSteps: 0,
    reps: 1,
    lapses: 0,
    lastReview: NOW,
  }

  it('saves the review and the new FSRS state in a single database call', async () => {
    const { client, rpc } = createQueryMock({ data: null, error: null })

    await repository(client).saveReview({
      cardId: 'c1',
      schedule,
      rating: 'good',
      kind: 'learning',
      reviewedAt: NOW,
      durationMs: 4200,
    })

    expect(rpc).toHaveBeenCalledWith('save_review', {
      p_card_id: 'c1',
      p_rating: 'good',
      p_kind: 'learning',
      p_reviewed_at: NOW.toISOString(),
      p_duration_ms: 4200,
      p_state: 'review',
      p_due: '2026-10-21T12:00:00.000Z',
      p_stability: 3.2,
      p_difficulty: 5.1,
      p_scheduled_days: 3,
      p_learning_steps: 0,
      p_reps: 1,
      p_lapses: 0,
      p_last_review: NOW.toISOString(),
    })
  })

  it('throws a translated error when the review cannot be saved', async () => {
    const { client } = createQueryMock({ data: null, error: { code: '', message: 'TypeError: Failed to fetch' } })

    await expect(
      repository(client).saveReview({
        cardId: 'c1',
        schedule,
        rating: 'good',
        kind: 'review',
        reviewedAt: NOW,
        durationMs: 1,
      }),
    ).rejects.toMatchObject({ code: 'errors.network' })
  })
})

describe('createSupabaseCardsRepository.listReviews', () => {
  it('lists the review history of a deck in order', async () => {
    const { client, from, query } = createQueryMock({
      data: [
        {
          id: 'r1',
          card_id: 'c1',
          deck_id: DECK_ID,
          rating: 'hard',
          kind: 'review',
          reviewed_at: '2026-10-18T10:00:00.000Z',
          duration_ms: 3100,
          scheduled_days: 4,
        },
      ],
      error: null,
    })

    const reviews = await repository(client).listReviews(DECK_ID)

    expect(from).toHaveBeenCalledWith('reviews')
    expect(query.eq).toHaveBeenCalledWith('deck_id', DECK_ID)
    expect(query.order).toHaveBeenCalledWith('reviewed_at', { ascending: true })
    expect(reviews).toEqual([
      {
        id: 'r1',
        cardId: 'c1',
        deckId: DECK_ID,
        rating: 'hard',
        kind: 'review',
        reviewedAt: new Date('2026-10-18T10:00:00.000Z'),
        durationMs: 3100,
        scheduledDays: 4,
      },
    ])
  })
})

describe('createSupabaseCardsRepository.updateCard', () => {
  it('changes the front and back of a card, keeping its schedule', async () => {
    const { client, from, query } = createQueryMock({
      data: row('c1', 'hi', 'oi', '2026-10-18T10:00:00.000Z'),
      error: null,
    })

    const card = await repository(client).updateCard('c1', { front: 'hi', back: 'oi' })

    expect(from).toHaveBeenCalledWith('cards')
    expect(query.update).toHaveBeenCalledWith({ front: 'hi', back: 'oi' })
    expect(query.eq).toHaveBeenCalledWith('id', 'c1')
    expect(card).toMatchObject({ id: 'c1', front: 'hi', back: 'oi', schedule: { state: 'new' } })
  })

  it('throws a translated error when the card cannot be saved', async () => {
    const { client } = createQueryMock({ data: null, error: { code: '', message: 'TypeError: Failed to fetch' } })

    await expect(repository(client).updateCard('c1', { front: 'a', back: 'b' })).rejects.toMatchObject({
      code: 'errors.network',
    })
  })
})

describe('createSupabaseCardsRepository.duplicateCard', () => {
  it('copies the front and back into a new card with a fresh schedule', async () => {
    const { client, query } = createQueryMock({ data: null, error: null })
    query.single
      .mockResolvedValueOnce({ data: { deck_id: DECK_ID, front: 'hi', back: 'oi' }, error: null })
      .mockResolvedValueOnce({ data: row('c9', 'hi', 'oi', NOW.toISOString()), error: null })

    const copy = await repository(client).duplicateCard('c1')

    expect(query.eq).toHaveBeenCalledWith('id', 'c1')
    expect(query.insert).toHaveBeenCalledWith(
      expect.objectContaining({ deck_id: DECK_ID, front: 'hi', back: 'oi', state: 'new', reps: 0 }),
    )
    expect(copy).toMatchObject({ id: 'c9', front: 'hi', back: 'oi' })
  })
})

describe('createSupabaseCardsRepository.deleteCard', () => {
  it('deletes the card', async () => {
    const { client, query } = createQueryMock({ data: null, error: null })
    query.eq.mockResolvedValueOnce({ error: null } as never)

    await repository(client).deleteCard('c1')

    expect(query.delete).toHaveBeenCalled()
    expect(query.eq).toHaveBeenCalledWith('id', 'c1')
  })

  it('throws a translated error when the card cannot be deleted', async () => {
    const { client, query } = createQueryMock({ data: null, error: null })
    query.eq.mockResolvedValueOnce({ error: { code: '42501', message: 'rls' } } as never)

    await expect(repository(client).deleteCard('c1')).rejects.toMatchObject({ code: 'errors.forbidden' })
  })
})
