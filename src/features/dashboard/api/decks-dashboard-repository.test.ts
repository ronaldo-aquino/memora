import { createMockDecksRepository } from '@/features/decks'
import { createDecksDashboardRepository } from './decks-dashboard-repository'

describe('createDecksDashboardRepository', () => {
  it('builds the summary from the decks of the user', async () => {
    const decks = createMockDecksRepository()
    const listDecks = vi.spyOn(decks, 'listDecks')

    const summary = await createDecksDashboardRepository({ decks, now: () => new Date(2026, 9, 18) }).getSummary()

    expect(listDecks).toHaveBeenCalledTimes(1)
    expect(summary.decks).toHaveLength(7)
    expect(summary.reviewedToday).toBe(0)
  })

  it('fails when the decks cannot be loaded', async () => {
    const decks = createMockDecksRepository()
    vi.spyOn(decks, 'listDecks').mockRejectedValue(new Error('offline'))

    await expect(createDecksDashboardRepository({ decks }).getSummary()).rejects.toThrow('offline')
  })
})
