import {
  createEmptyCard,
  fsrs,
  generatorParameters,
  Rating as FsrsRating,
  type Card as FsrsCard,
  type Grade,
  type State,
} from 'ts-fsrs'

export const RATINGS = ['again', 'hard', 'good', 'easy'] as const
export type Rating = (typeof RATINGS)[number]

const STATES = ['new', 'learning', 'review', 'relearning'] as const
export type ScheduleState = (typeof STATES)[number]

export type CardSchedule = {
  state: ScheduleState
  due: Date
  stability: number
  difficulty: number
  scheduledDays: number
  learningSteps: number
  reps: number
  lapses: number
  lastReview: Date | null
}

export type ReviewOutcome = {
  rating: Rating
  previousState: ScheduleState
  state: ScheduleState
  scheduledDays: number
  due: Date
}

const GRADES: Record<Rating, Grade> = {
  again: FsrsRating.Again,
  hard: FsrsRating.Hard,
  good: FsrsRating.Good,
  easy: FsrsRating.Easy,
}

const scheduler = fsrs(generatorParameters({ enable_fuzz: false }))

function toFsrs(schedule: CardSchedule): FsrsCard {
  return {
    due: schedule.due,
    stability: schedule.stability,
    difficulty: schedule.difficulty,
    elapsed_days: 0,
    scheduled_days: schedule.scheduledDays,
    learning_steps: schedule.learningSteps,
    reps: schedule.reps,
    lapses: schedule.lapses,
    state: STATES.indexOf(schedule.state) as State,
    last_review: schedule.lastReview ?? undefined,
  }
}

function fromFsrs(card: FsrsCard): CardSchedule {
  return {
    state: STATES[card.state],
    due: card.due,
    stability: card.stability,
    difficulty: card.difficulty,
    scheduledDays: card.scheduled_days,
    learningSteps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    lastReview: card.last_review ?? null,
  }
}

export function createNewSchedule(now: Date): CardSchedule {
  return fromFsrs(createEmptyCard(now))
}

export function previewRatings(schedule: CardSchedule, now: Date): Record<Rating, CardSchedule> {
  const preview = scheduler.repeat(toFsrs(schedule), now)
  return Object.fromEntries(RATINGS.map((rating) => [rating, fromFsrs(preview[GRADES[rating]].card)])) as Record<
    Rating,
    CardSchedule
  >
}

export function applyRating(schedule: CardSchedule, rating: Rating, now: Date) {
  const next = fromFsrs(scheduler.next(toFsrs(schedule), now, GRADES[rating]).card)
  const log: ReviewOutcome = {
    rating,
    previousState: schedule.state,
    state: next.state,
    scheduledDays: next.scheduledDays,
    due: next.due,
  }
  return { schedule: next, log }
}

export function isDue(schedule: CardSchedule, now: Date) {
  return schedule.due.getTime() <= now.getTime()
}
