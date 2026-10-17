import type { Card } from '@/features/decks'
import { applyRating as schedule, createNewSchedule } from '@/lib/scheduling/scheduler'
import { buildQueue, createSession, getElapsedMs, getSummary, studyReducer, type StudySession } from './study-session'

const NOW = new Date(2026, 9, 17, 9, 0)

function card(id: string, overrides: Partial<Card> = {}): Card {
  return {
    id,
    deckId: 'es',
    front: `front ${id}`,
    back: `back ${id}`,
    createdAt: NOW,
    schedule: createNewSchedule(NOW),
    ...overrides,
  }
}

const reviewedCard = (id: string, rating: 'good' | 'easy', at = NOW) =>
  card(id, { schedule: schedule(createNewSchedule(at), rating, at).schedule })

describe('buildQueue', () => {
  it('takes the due cards first and then new cards up to the daily limit', () => {
    const due = reviewedCard('due', 'good')
    const notDue = reviewedCard('later', 'easy')
    const fresh = [card('n1'), card('n2'), card('n3')]

    const queue = buildQueue([notDue, ...fresh, due], 'review', {
      now: new Date(NOW.getTime() + 20 * 60 * 1000),
      newLimit: 2,
    })

    expect(queue.map((item) => item.id)).toEqual(['due', 'n1', 'n2'])
  })

  it('practices every card, due or not', () => {
    const cards = [reviewedCard('later', 'easy'), card('n1')]

    expect(buildQueue(cards, 'practice', { now: NOW, newLimit: 0 }).map((item) => item.id)).toEqual(['later', 'n1'])
  })
})

describe('studyReducer', () => {
  const start = () => createSession([card('a'), card('b')], 'review', NOW.getTime())
  const run = (session: StudySession, ...actions: Parameters<typeof studyReducer>[1][]) =>
    actions.reduce(studyReducer, session)

  it('reveals the answer before rating', () => {
    const session = start()

    expect(run(session, { type: 'rate', rating: 'good', at: 0 })).toBe(session)
    expect(run(session, { type: 'reveal' }).revealed).toBe(true)
  })

  it('counts ratings and moves to the next card', () => {
    const session = run(start(), { type: 'reveal' }, { type: 'rate', rating: 'hard', at: 0 })

    expect(session).toMatchObject({ index: 1, revealed: false, reviewed: 1 })
    expect(session.counts).toEqual({ again: 0, hard: 1, good: 0, easy: 0 })
  })

  it('sends a forgotten card to the end of the session once', () => {
    let session = run(start(), { type: 'reveal' }, { type: 'rate', rating: 'again', at: 0 })
    expect(session.queue.map((item) => item.id)).toEqual(['a', 'b', 'a'])

    session = run(session, { type: 'reveal' }, { type: 'rate', rating: 'good', at: 0 })
    session = run(session, { type: 'reveal' }, { type: 'rate', rating: 'again', at: 0 })
    expect(session.queue.map((item) => item.id)).toEqual(['a', 'b', 'a'])
    expect(session.finished).toBe(true)
  })

  it('finishes after the last card', () => {
    const session = run(
      start(),
      { type: 'reveal' },
      { type: 'rate', rating: 'good', at: 0 },
      { type: 'reveal' },
      { type: 'rate', rating: 'easy', at: 0 },
    )

    expect(session.finished).toBe(true)
  })

  it('stops the clock while paused and ignores input', () => {
    const started = NOW.getTime()
    let session = run(start(), { type: 'pause', at: started + 10_000 })

    expect(run(session, { type: 'reveal' }).revealed).toBe(false)
    expect(getElapsedMs(session, started + 60_000)).toBe(10_000)

    session = run(session, { type: 'resume', at: started + 60_000 })
    expect(getElapsedMs(session, started + 65_000)).toBe(15_000)
  })
})

describe('getSummary', () => {
  it('computes accuracy, time and time per card', () => {
    const session: StudySession = {
      ...createSession([card('a')], 'review', 0),
      reviewed: 12,
      counts: { again: 2, hard: 2, good: 6, easy: 2 },
      finished: true,
    }

    expect(getSummary(session, 402_000)).toEqual({
      reviewed: 12,
      accuracy: 83,
      elapsedMs: 402_000,
      msPerCard: 33_500,
      counts: { again: 2, hard: 2, good: 6, easy: 2 },
    })
  })
})
