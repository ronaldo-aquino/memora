import type { DecksRepository } from '@/features/decks'
import { buildDashboardSummary } from '../lib/build-dashboard-summary'
import type { DashboardRepository } from './dashboard-repository'

type Dependencies = {
  decks: DecksRepository
  now?: () => Date
}

export function createDecksDashboardRepository({ decks, now = () => new Date() }: Dependencies): DashboardRepository {
  return {
    async getSummary() {
      return buildDashboardSummary(await decks.listDecks(), now())
    },
  }
}
