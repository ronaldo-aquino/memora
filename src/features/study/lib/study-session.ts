import type { Card } from '@/features/decks'
import { isDue, type Rating } from '@/lib/scheduling/scheduler'

export type StudyMode = 'review' | 'practice'
export type RatingCounts = Record<Rating, number>

export type StudySession = {
  mode: StudyMode
  queue: Card[]
  index: number
  revealed: boolean
  counts: RatingCounts
  reviewed: number
  requeued: string[]
  finished: boolean
  startedAt: number
  cardStartedAt: number
  pausedAt: number | null
  pausedMs: number
}

export type StudyAction =
  | { type: 'reveal' }
  | { type: 'rate'; rating: Rating; at: number }
  | { type: 'pause'; at: number }
  | { type: 'resume'; at: number }

type QueueOptions = {
  now: Date
  newLimit: number
}

const EMPTY_COUNTS: RatingCounts = { again: 0, hard: 0, good: 0, easy: 0 }

export function buildQueue(cards: Card[], mode: StudyMode, { now, newLimit }: QueueOptions) {
  if (mode === 'practice') return [...cards]
  const due = cards
    .filter((card) => card.schedule.state !== 'new' && isDue(card.schedule, now))
    .sort((a, b) => a.schedule.due.getTime() - b.schedule.due.getTime())
  const fresh = cards.filter((card) => card.schedule.state === 'new').slice(0, newLimit)
  return [...due, ...fresh]
}

export function createSession(queue: Card[], mode: StudyMode, startedAt: number): StudySession {
  return {
    mode,
    queue,
    index: 0,
    revealed: false,
    counts: EMPTY_COUNTS,
    reviewed: 0,
    requeued: [],
    finished: queue.length === 0,
    startedAt,
    cardStartedAt: startedAt,
    pausedAt: null,
    pausedMs: 0,
  }
}

export function studyReducer(session: StudySession, action: StudyAction): StudySession {
  const blocked = session.finished || session.pausedAt !== null

  switch (action.type) {
    case 'reveal':
      return blocked || session.revealed ? session : { ...session, revealed: true }

    case 'rate': {
      if (blocked || !session.revealed) return session
      const card = session.queue[session.index]
      const requeue = action.rating === 'again' && !session.requeued.includes(card.id)
      const queue = requeue ? [...session.queue, card] : session.queue
      const index = session.index + 1
      return {
        ...session,
        queue,
        index,
        revealed: false,
        counts: { ...session.counts, [action.rating]: session.counts[action.rating] + 1 },
        reviewed: session.reviewed + 1,
        requeued: requeue ? [...session.requeued, card.id] : session.requeued,
        finished: index >= queue.length,
        cardStartedAt: action.at,
      }
    }

    case 'pause':
      return blocked ? session : { ...session, pausedAt: action.at }

    case 'resume':
      if (session.pausedAt === null) return session
      return {
        ...session,
        pausedAt: null,
        pausedMs: session.pausedMs + (action.at - session.pausedAt),
        cardStartedAt: session.cardStartedAt + (action.at - session.pausedAt),
      }
  }
}

export function getElapsedMs(session: StudySession, now: number) {
  return Math.max(0, (session.pausedAt ?? now) - session.startedAt - session.pausedMs)
}

export function getSummary(session: StudySession, elapsedMs: number) {
  const reviewed = session.reviewed
  return {
    reviewed,
    accuracy: reviewed ? Math.round(((reviewed - session.counts.again) / reviewed) * 100) : 0,
    elapsedMs,
    msPerCard: reviewed ? Math.round(elapsedMs / reviewed) : 0,
    counts: session.counts,
  }
}

export type SessionSummary = ReturnType<typeof getSummary>
