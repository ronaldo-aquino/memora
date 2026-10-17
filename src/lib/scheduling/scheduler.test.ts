import { applyRating, createNewSchedule, isDue, previewRatings, RATINGS } from './scheduler'

const NOW = new Date(2026, 9, 17, 9, 0)
const MINUTE = 60 * 1000
const DAY = 24 * 60 * MINUTE

describe('scheduler (FSRS)', () => {
  it('creates a new card that is due right away', () => {
    const schedule = createNewSchedule(NOW)

    expect(schedule).toMatchObject({ state: 'new', reps: 0, lapses: 0, lastReview: null })
    expect(isDue(schedule, NOW)).toBe(true)
  })

  it('previews a longer interval for each better rating', () => {
    const preview = previewRatings(createNewSchedule(NOW), NOW)
    const delays = RATINGS.map((rating) => preview[rating].due.getTime() - NOW.getTime())

    expect(delays[0]).toBeLessThan(10 * MINUTE)
    expect(delays[0]).toBeLessThanOrEqual(delays[1])
    expect(delays[1]).toBeLessThanOrEqual(delays[2])
    expect(delays[2]).toBeLessThan(delays[3])
    expect(delays[3]).toBeGreaterThanOrEqual(DAY)
  })

  it('moves a new card into learning and then review', () => {
    const learning = applyRating(createNewSchedule(NOW), 'good', NOW).schedule
    expect(learning).toMatchObject({ state: 'learning', reps: 1 })
    expect(learning.lastReview).toEqual(NOW)

    const later = new Date(learning.due.getTime() + MINUTE)
    const review = applyRating(learning, 'good', later).schedule
    expect(review.state).toBe('review')
    expect(review.due.getTime() - later.getTime()).toBeGreaterThanOrEqual(DAY)
  })

  it('counts a lapse when a review card is forgotten', () => {
    const learning = applyRating(createNewSchedule(NOW), 'easy', NOW).schedule
    const forgotten = applyRating(learning, 'again', learning.due)

    expect(forgotten.schedule).toMatchObject({ state: 'relearning', lapses: 1 })
    expect(forgotten.log).toMatchObject({ rating: 'again', previousState: 'review' })
  })

  it('is not due before its next review', () => {
    const schedule = applyRating(createNewSchedule(NOW), 'easy', NOW).schedule

    expect(isDue(schedule, NOW)).toBe(false)
    expect(isDue(schedule, schedule.due)).toBe(true)
  })
})
