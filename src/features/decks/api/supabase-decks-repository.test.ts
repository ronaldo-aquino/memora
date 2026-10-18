import { AppError } from '@/lib/errors/app-error'
import type { AppSupabaseClient } from '@/lib/supabase/client'
import { createSupabaseDecksRepository } from './supabase-decks-repository'

const ROW = { id: 'd1b2c3d4-0000-4000-8000-000000000001', title: 'Inglês', description: 'Frases', color: '#3346D3' }

function createQueryMock(response: unknown) {
  const query = {
    insert: vi.fn(() => query),
    select: vi.fn(() => query),
    eq: vi.fn(() => query),
    order: vi.fn().mockResolvedValue(response),
    single: vi.fn().mockResolvedValue(response),
    maybeSingle: vi.fn().mockResolvedValue(response),
  }
  const from = vi.fn(() => query)
  const client = { from } as unknown as AppSupabaseClient
  return { client, from, query }
}

describe('createSupabaseDecksRepository.createDeck', () => {
  it('inserts only the title and description, letting the database set the owner', async () => {
    const { client, from, query } = createQueryMock({ data: ROW, error: null })

    const deck = await createSupabaseDecksRepository(client).createDeck({ title: 'Inglês', description: 'Frases' })

    expect(from).toHaveBeenCalledWith('decks')
    expect(query.insert).toHaveBeenCalledWith({ title: 'Inglês', description: 'Frases' })
    expect(query.select).toHaveBeenCalledWith('id, title, description, color')
    expect(deck).toEqual({
      ...ROW,
      cardCount: 0,
      dueCount: 0,
      mastery: 0,
      lastStudiedAt: null,
    })
  })

  it('throws a translated error when the database refuses the deck', async () => {
    const { client } = createQueryMock({ data: null, error: { code: '42501', message: 'row-level security' } })

    const promise = createSupabaseDecksRepository(client).createDeck({ title: 'Inglês', description: '' })

    await expect(promise).rejects.toBeInstanceOf(AppError)
    await expect(promise).rejects.toMatchObject({ code: 'errors.forbidden' })
  })

  it('reports a network failure', async () => {
    const { client } = createQueryMock({ data: null, error: { code: '', message: 'TypeError: Failed to fetch' } })

    await expect(
      createSupabaseDecksRepository(client).createDeck({ title: 'Inglês', description: '' }),
    ).rejects.toMatchObject({ code: 'errors.network' })
  })
})

describe('createSupabaseDecksRepository.getDeck', () => {
  it('loads one deck by id', async () => {
    const { client, query } = createQueryMock({ data: ROW, error: null })

    const deck = await createSupabaseDecksRepository(client).getDeck(ROW.id)

    expect(query.eq).toHaveBeenCalledWith('id', ROW.id)
    expect(deck).toMatchObject({ id: ROW.id, title: 'Inglês', cardCount: 0 })
  })

  it('returns null when the deck does not exist or belongs to someone else', async () => {
    const { client } = createQueryMock({ data: null, error: null })

    expect(await createSupabaseDecksRepository(client).getDeck(ROW.id)).toBeNull()
  })

  it('returns null for an id that is not a valid deck id', async () => {
    const { client } = createQueryMock({
      data: null,
      error: { code: '22P02', message: 'invalid input syntax for type uuid' },
    })

    expect(await createSupabaseDecksRepository(client).getDeck('es')).toBeNull()
  })
})

describe('createSupabaseDecksRepository.listDecks', () => {
  it('lists the decks the database returns for the logged in user, newest first', async () => {
    const second = { ...ROW, id: 'd1b2c3d4-0000-4000-8000-000000000002', title: 'Espanhol' }
    const { client, from, query } = createQueryMock({ data: [second, ROW], error: null })

    const decks = await createSupabaseDecksRepository(client).listDecks()

    expect(from).toHaveBeenCalledWith('decks')
    expect(query.select).toHaveBeenCalledWith('id, title, description, color')
    expect(query.order).toHaveBeenCalledWith('created_at', { ascending: false })
    expect(decks.map((deck) => deck.title)).toEqual(['Espanhol', 'Inglês'])
    expect(decks[0]).toMatchObject({ cardCount: 0, dueCount: 0, mastery: 0, lastStudiedAt: null })
  })

  it('throws a translated error when the list cannot be loaded', async () => {
    const { client } = createQueryMock({ data: null, error: { code: '', message: 'TypeError: Failed to fetch' } })

    await expect(createSupabaseDecksRepository(client).listDecks()).rejects.toMatchObject({ code: 'errors.network' })
  })
})

describe('createSupabaseDecksRepository (not connected yet)', () => {
  it.each(['updateDeck', 'deleteDeck', 'restoreDeck'] as const)('%s fails clearly', async (method) => {
    const { client } = createQueryMock({ data: null, error: null })
    const repository = createSupabaseDecksRepository(client) as unknown as Record<string, () => Promise<unknown>>

    await expect(repository[method]()).rejects.toMatchObject({ code: 'errors.backendUnavailable' })
  })
})
