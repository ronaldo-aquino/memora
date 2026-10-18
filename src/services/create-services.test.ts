import type { AppSupabaseClient } from '@/lib/supabase/client'
import { createServices } from './create-services'

const supabase = { auth: {} } as unknown as AppSupabaseClient
const analytics = { capture: vi.fn(), identify: vi.fn(), reset: vi.fn(), captureException: vi.fn() }

describe('createServices', () => {
  it('serves mock data when useMockData is true', async () => {
    const services = createServices({ supabase, analytics, useMockData: true })

    expect(await services.decks.listDecks()).toHaveLength(7)
    expect((await services.dashboard.getSummary()).reviewedToday).toBe(46)
    expect(await services.cards.listCards('es')).toHaveLength(10)
  })

  it('uses the real backend when useMockData is false, failing clearly where it is not connected yet', async () => {
    const services = createServices({ supabase, analytics, useMockData: false })

    await expect(services.decks.deleteDeck('es')).rejects.toMatchObject({ code: 'errors.backendUnavailable' })
    await expect(services.dashboard.getSummary()).rejects.toMatchObject({ code: 'errors.backendUnavailable' })
    await expect(services.cards.deleteCard('card-1')).rejects.toMatchObject({ code: 'errors.backendUnavailable' })
    await expect(services.preferences.getPreferences()).rejects.toMatchObject({ code: 'errors.backendUnavailable' })
  })

  it('creates decks in Supabase when useMockData is false', async () => {
    const single = vi.fn().mockResolvedValue({
      data: { id: 'deck-1', title: 'Inglês', description: '', color: '#3346D3' },
      error: null,
    })
    const query = { insert: vi.fn(() => query), select: vi.fn(() => query), single }
    const from = vi.fn(() => query)
    const backend = { auth: {}, from } as unknown as AppSupabaseClient

    const deck = await createServices({ supabase: backend, analytics, useMockData: false }).decks.createDeck({
      title: 'Inglês',
      description: '',
    })

    expect(from).toHaveBeenCalledWith('decks')
    expect(deck.id).toBe('deck-1')
  })

  it('always uses the real authentication', () => {
    expect(createServices({ supabase, analytics, useMockData: true }).auth).toBeDefined()
    expect(createServices({ supabase, analytics, useMockData: false }).auth).toBeDefined()
  })
})
