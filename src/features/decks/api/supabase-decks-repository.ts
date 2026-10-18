import { AppError } from '@/lib/errors/app-error'
import type { AppSupabaseClient } from '@/lib/supabase/client'
import type { Tables } from '@/lib/supabase/database.types'
import { mapSupabaseError } from '@/lib/supabase/map-supabase-error'
import type { Deck, DecksRepository } from './decks-repository'

const DECK_COLUMNS = 'id, title, description, color, last_studied_at'
const COUNTED_COLUMNS = `${DECK_COLUMNS}, card_count:cards(count), due_count:cards(count), mastered_count:cards(count)`
const MASTERED_MIN_DAYS = 21
const INVALID_ID = '22P02'

type DeckRow = Pick<Tables<'decks'>, 'id' | 'title' | 'description' | 'color' | 'last_studied_at'>
type CountedDeckRow = DeckRow & {
  card_count: { count: number }[]
  due_count: { count: number }[]
  mastered_count: { count: number }[]
}

type Options = {
  now?: () => Date
}

function toDeck({ last_studied_at, ...row }: DeckRow): Deck {
  return {
    ...row,
    cardCount: 0,
    dueCount: 0,
    mastery: 0,
    lastStudiedAt: last_studied_at ? new Date(last_studied_at) : null,
  }
}

function toCountedDeck({ card_count, due_count, mastered_count, ...row }: CountedDeckRow): Deck {
  const cardCount = card_count[0]?.count ?? 0
  const mastered = mastered_count[0]?.count ?? 0
  return {
    ...toDeck(row),
    cardCount,
    dueCount: due_count[0]?.count ?? 0,
    mastery: cardCount ? Math.round((mastered / cardCount) * 100) : 0,
  }
}

async function notConnectedYet(): Promise<never> {
  throw new AppError('errors.backendUnavailable')
}

export function createSupabaseDecksRepository(
  client: AppSupabaseClient,
  { now = () => new Date() }: Options = {},
): DecksRepository {
  const selectCounted = () =>
    client
      .from('decks')
      .select(COUNTED_COLUMNS)
      .lte('due_count.due', now().toISOString())
      .eq('mastered_count.state', 'review')
      .gte('mastered_count.scheduled_days', MASTERED_MIN_DAYS)

  return {
    async listDecks() {
      const { data, error } = await selectCounted().order('created_at', { ascending: false })
      if (error) throw mapSupabaseError(error)

      return (data as CountedDeckRow[]).map(toCountedDeck)
    },

    async createDeck({ title, description }) {
      const { data, error } = await client.from('decks').insert({ title, description }).select(DECK_COLUMNS).single()
      if (error) throw mapSupabaseError(error)

      return toDeck(data)
    },

    async getDeck(id) {
      const { data, error } = await selectCounted().eq('id', id).maybeSingle()
      if (error?.code === INVALID_ID) return null
      if (error) throw mapSupabaseError(error)

      return data ? toCountedDeck(data as CountedDeckRow) : null
    },

    updateDeck: notConnectedYet,
    deleteDeck: notConnectedYet,
    restoreDeck: notConnectedYet,
  }
}
