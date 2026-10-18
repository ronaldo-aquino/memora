import { AppError } from '@/lib/errors/app-error'
import type { AppSupabaseClient } from '@/lib/supabase/client'
import type { Tables } from '@/lib/supabase/database.types'
import { mapSupabaseError } from '@/lib/supabase/map-supabase-error'
import type { Deck, DecksRepository } from './decks-repository'

const DECK_COLUMNS = 'id, title, description, color'
const INVALID_ID = '22P02'

type DeckRow = Pick<Tables<'decks'>, 'id' | 'title' | 'description' | 'color'>

function toDeck(row: DeckRow): Deck {
  return { ...row, cardCount: 0, dueCount: 0, mastery: 0, lastStudiedAt: null }
}

async function notConnectedYet(): Promise<never> {
  throw new AppError('errors.backendUnavailable')
}

export function createSupabaseDecksRepository(client: AppSupabaseClient): DecksRepository {
  return {
    async listDecks() {
      const { data, error } = await client.from('decks').select(DECK_COLUMNS).order('created_at', { ascending: false })
      if (error) throw mapSupabaseError(error)

      return data.map(toDeck)
    },

    async createDeck({ title, description }) {
      const { data, error } = await client.from('decks').insert({ title, description }).select(DECK_COLUMNS).single()
      if (error) throw mapSupabaseError(error)

      return toDeck(data)
    },

    async getDeck(id) {
      const { data, error } = await client.from('decks').select(DECK_COLUMNS).eq('id', id).maybeSingle()
      if (error?.code === INVALID_ID) return null
      if (error) throw mapSupabaseError(error)

      return data ? toDeck(data) : null
    },

    updateDeck: notConnectedYet,
    deleteDeck: notConnectedYet,
    restoreDeck: notConnectedYet,
  }
}
