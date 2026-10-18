import { AppError } from '@/lib/errors/app-error'
import { createNewSchedule, type CardSchedule, type ScheduleState } from '@/lib/scheduling/scheduler'
import type { AppSupabaseClient } from '@/lib/supabase/client'
import type { Tables, TablesInsert } from '@/lib/supabase/database.types'
import { mapSupabaseError } from '@/lib/supabase/map-supabase-error'
import type { Card, CardInput, CardsRepository } from './cards-repository'

const CARD_COLUMNS =
  'id, deck_id, front, back, created_at, state, due, stability, difficulty, scheduled_days, learning_steps, reps, lapses, last_review'
const INVALID_ID = '22P02'

type CardRow = Omit<Tables<'cards'>, 'user_id' | 'updated_at'>

type Options = {
  now?: () => Date
}

function toCard(row: CardRow): Card {
  return {
    id: row.id,
    deckId: row.deck_id,
    front: row.front,
    back: row.back,
    createdAt: new Date(row.created_at),
    schedule: {
      state: row.state as ScheduleState,
      due: new Date(row.due),
      stability: row.stability,
      difficulty: row.difficulty,
      scheduledDays: row.scheduled_days,
      learningSteps: row.learning_steps,
      reps: row.reps,
      lapses: row.lapses,
      lastReview: row.last_review ? new Date(row.last_review) : null,
    },
  }
}

function toScheduleColumns(schedule: CardSchedule) {
  return {
    state: schedule.state,
    due: schedule.due.toISOString(),
    stability: schedule.stability,
    difficulty: schedule.difficulty,
    scheduled_days: schedule.scheduledDays,
    learning_steps: schedule.learningSteps,
    reps: schedule.reps,
    lapses: schedule.lapses,
    last_review: schedule.lastReview?.toISOString() ?? null,
  }
}

function toNewCardRow(deckId: string, { front, back }: CardInput, createdAt: Date): TablesInsert<'cards'> {
  return {
    deck_id: deckId,
    front,
    back,
    created_at: createdAt.toISOString(),
    ...toScheduleColumns(createNewSchedule(createdAt)),
  }
}

async function notConnectedYet(): Promise<never> {
  throw new AppError('errors.backendUnavailable')
}

export function createSupabaseCardsRepository(
  client: AppSupabaseClient,
  { now = () => new Date() }: Options = {},
): CardsRepository {
  return {
    async listCards(deckId) {
      const { data, error } = await client
        .from('cards')
        .select(CARD_COLUMNS)
        .eq('deck_id', deckId)
        .order('created_at', { ascending: true })
      if (error?.code === INVALID_ID) return []
      if (error) throw mapSupabaseError(error)

      return data.map(toCard)
    },

    async createCard(deckId, input) {
      const { data, error } = await client
        .from('cards')
        .insert(toNewCardRow(deckId, input, now()))
        .select(CARD_COLUMNS)
        .single()
      if (error) throw mapSupabaseError(error)

      return toCard(data)
    },

    async importCards(deckId, inputs) {
      if (!inputs.length) return []
      const start = now().getTime()
      const rows = inputs.map((input, index) => toNewCardRow(deckId, input, new Date(start + index)))
      const { data, error } = await client.from('cards').insert(rows).select(CARD_COLUMNS)
      if (error) throw mapSupabaseError(error)

      return data.map(toCard).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    },

    updateCard: notConnectedYet,
    duplicateCard: notConnectedYet,
    deleteCard: notConnectedYet,
    saveReview: notConnectedYet,
    listReviews: notConnectedYet,
  }
}
