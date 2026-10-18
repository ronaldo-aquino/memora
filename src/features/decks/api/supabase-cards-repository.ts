import { createNewSchedule, type CardSchedule, type Rating, type ScheduleState } from '@/lib/scheduling/scheduler'
import type { AppSupabaseClient } from '@/lib/supabase/client'
import type { Tables, TablesInsert } from '@/lib/supabase/database.types'
import { mapSupabaseError } from '@/lib/supabase/map-supabase-error'
import type { Card, CardInput, CardsRepository, ReviewKind, ReviewRecord } from './cards-repository'

const CARD_COLUMNS =
  'id, deck_id, front, back, created_at, state, due, stability, difficulty, scheduled_days, learning_steps, reps, lapses, last_review'
const REVIEW_COLUMNS = 'id, card_id, deck_id, rating, kind, reviewed_at, duration_ms, scheduled_days'
const INVALID_ID = '22P02'

type CardRow = Omit<Tables<'cards'>, 'user_id' | 'updated_at'>
type ReviewRow = Omit<Tables<'reviews'>, 'user_id' | 'created_at'>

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

function toReview(row: ReviewRow): ReviewRecord {
  return {
    id: row.id,
    cardId: row.card_id,
    deckId: row.deck_id,
    rating: row.rating as Rating,
    kind: row.kind as ReviewKind,
    reviewedAt: new Date(row.reviewed_at),
    durationMs: row.duration_ms,
    scheduledDays: row.scheduled_days,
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

    async saveReview({ cardId, schedule, rating, kind, reviewedAt, durationMs }) {
      const columns = toScheduleColumns(schedule)
      const { error } = await client.rpc('save_review', {
        p_card_id: cardId,
        p_rating: rating,
        p_kind: kind,
        p_reviewed_at: reviewedAt.toISOString(),
        p_duration_ms: durationMs,
        p_state: columns.state,
        p_due: columns.due,
        p_stability: columns.stability,
        p_difficulty: columns.difficulty,
        p_scheduled_days: columns.scheduled_days,
        p_learning_steps: columns.learning_steps,
        p_reps: columns.reps,
        p_lapses: columns.lapses,
        p_last_review: columns.last_review ?? reviewedAt.toISOString(),
      })
      if (error) throw mapSupabaseError(error)
    },

    async listReviews(deckId) {
      const { data, error } = await client
        .from('reviews')
        .select(REVIEW_COLUMNS)
        .eq('deck_id', deckId)
        .order('reviewed_at', { ascending: true })
      if (error?.code === INVALID_ID) return []
      if (error) throw mapSupabaseError(error)

      return data.map(toReview)
    },

    async updateCard(cardId, { front, back }) {
      const { data, error } = await client
        .from('cards')
        .update({ front, back })
        .eq('id', cardId)
        .select(CARD_COLUMNS)
        .single()
      if (error) throw mapSupabaseError(error)

      return toCard(data)
    },

    async duplicateCard(cardId) {
      const original = await client.from('cards').select('deck_id, front, back').eq('id', cardId).single()
      if (original.error) throw mapSupabaseError(original.error)

      const { deck_id, front, back } = original.data
      const { data, error } = await client
        .from('cards')
        .insert(toNewCardRow(deck_id, { front, back }, now()))
        .select(CARD_COLUMNS)
        .single()
      if (error) throw mapSupabaseError(error)

      return toCard(data)
    },

    async deleteCard(cardId) {
      const { error } = await client.from('cards').delete().eq('id', cardId)
      if (error) throw mapSupabaseError(error)
    },
  }
}
