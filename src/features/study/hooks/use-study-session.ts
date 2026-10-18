import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { ROUTES } from '@/config/routes'
import type { Deck } from '@/features/decks'
import { usePreferences } from '@/features/settings'
import { useLanguage } from '@/i18n/use-language'
import { useTranslateError } from '@/i18n/use-translate-error'
import { safeTrack } from '@/lib/analytics/safe-track'
import { toAppError } from '@/lib/errors/app-error'
import { invalidateLearningData, queryKeys } from '@/lib/query/query-keys'
import { applyRating, previewRatings, RATINGS, type CardSchedule, type Rating } from '@/lib/scheduling/scheduler'
import { useServices } from '@/services/use-services'
import { formatInterval } from '../lib/study-format'
import {
  buildQueue,
  createSession,
  getElapsedMs,
  getSummary,
  studyReducer,
  type StudyAction,
  type StudyMode,
  type StudySession,
} from '../lib/study-session'

const CLOCK_TICK_MS = 1000

type LoadState =
  | { status: 'loading' | 'notFound' | 'error'; deck: null; totalCards: 0 }
  | { status: 'ready'; deck: Deck; totalCards: number }

export function useStudySession(deckId: string, mode: StudyMode) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const translateError = useTranslateError()
  const { decks, cards, analytics } = useServices()
  const queryClient = useQueryClient()
  const { status: preferencesStatus, preferences } = usePreferences()
  const { newCardsPerDay, showIntervals } = preferences
  const navigate = useNavigate()
  const location = useLocation()
  const [load, setLoad] = useState<LoadState>({ status: 'loading', deck: null, totalCards: 0 })
  const [session, setSession] = useState<StudySession | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const [exiting, setExiting] = useState(false)
  const [remainingDue, setRemainingDue] = useState(0)
  const [schedules, setSchedules] = useState<Map<string, CardSchedule>>(() => new Map())
  const autoPaused = useRef(false)

  const dispatch = (action: StudyAction) => setSession((current) => (current ? studyReducer(current, action) : current))

  const fetchSession = useCallback(
    () =>
      Promise.all([
        queryClient.fetchQuery({
          queryKey: queryKeys.deck(deckId),
          queryFn: () => decks.getDeck(deckId),
          staleTime: 0,
        }),
        queryClient.fetchQuery({
          queryKey: queryKeys.cards(deckId),
          queryFn: () => cards.listCards(deckId),
          staleTime: 0,
        }),
      ]),
    [queryClient, decks, cards, deckId],
  )

  const applySession = useCallback(
    ([deck, deckCards]: Awaited<ReturnType<typeof fetchSession>>) => {
      if (!deck) {
        setLoad({ status: 'notFound', deck: null, totalCards: 0 })
        return
      }
      const startedAt = Date.now()
      const queue = buildQueue(deckCards, mode, { now: new Date(startedAt), newLimit: newCardsPerDay })
      setSchedules(new Map(deckCards.map((card) => [card.id, card.schedule])))
      setSession(createSession(queue, mode, startedAt))
      setNow(startedAt)
      setLoad({ status: 'ready', deck, totalCards: deckCards.length })
      if (queue.length) safeTrack(() => analytics.capture('study_session_started', { mode, cards: queue.length }))
    },
    [analytics, mode, newCardsPerDay],
  )

  const failSession = () => setLoad({ status: 'error', deck: null, totalCards: 0 })

  useEffect(() => {
    if (preferencesStatus === 'loading') return
    let active = true
    fetchSession()
      .then((result) => active && applySession(result))
      .catch(() => active && failSession())
    return () => {
      active = false
    }
  }, [fetchSession, applySession, preferencesStatus])

  const start = () => fetchSession().then(applySession).catch(failSession)

  const running = Boolean(session && !session.finished && session.pausedAt === null && session.queue.length)
  useEffect(() => {
    if (!running) return
    const timer = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS)
    return () => clearInterval(timer)
  }, [running])

  const current = session && !session.finished ? session.queue[session.index] : null
  const currentSchedule = current ? (schedules.get(current.id) ?? current.schedule) : null
  const elapsedMs = session ? getElapsedMs(session, now) : 0

  const intervals =
    mode === 'review' && showIntervals && currentSchedule
      ? (() => {
          const preview = previewRatings(currentSchedule, new Date(now))
          return Object.fromEntries(
            RATINGS.map((rating) => [rating, formatInterval(new Date(now), preview[rating].due, language)]),
          ) as Record<Rating, string>
        })()
      : null

  const finish = async (finished: StudySession) => {
    const summary = getSummary(finished, getElapsedMs(finished, Date.now()))
    safeTrack(() =>
      analytics.capture('study_session_completed', {
        mode,
        reviewed: summary.reviewed,
        accuracy: summary.accuracy,
        duration_seconds: Math.round(summary.elapsedMs / 1000),
      }),
    )
    await invalidateLearningData(queryClient)
    try {
      const all = await queryClient.fetchQuery({
        queryKey: queryKeys.deckList(),
        queryFn: () => decks.listDecks(),
        staleTime: 0,
      })
      setRemainingDue(all.reduce((sum, deck) => sum + deck.dueCount, 0))
    } catch {
      setRemainingDue(0)
    }
  }

  const rate = async (rating: Rating) => {
    if (!session || !current || !currentSchedule || !session.revealed || session.pausedAt !== null) return
    const at = Date.now()
    const next = studyReducer(session, { type: 'rate', rating, at })
    setSession(next)
    setNow(at)

    const reviewedAt = new Date(at)
    const result = mode === 'review' ? applyRating(currentSchedule, rating, reviewedAt).schedule : currentSchedule
    setSchedules((previous) => new Map(previous).set(current.id, result))
    try {
      await cards.saveReview({
        cardId: current.id,
        schedule: result,
        rating,
        kind: mode === 'practice' ? 'practice' : currentSchedule.state === 'review' ? 'review' : 'learning',
        reviewedAt,
        durationMs: at - session.cardStartedAt,
      })
    } catch (error) {
      toast.error(t('study.saveFailed', { reason: translateError(toAppError(error).code) }))
    }
    void invalidateLearningData(queryClient, { refetchActive: false })
    if (next.finished) await finish(next)
  }

  const leave = () => {
    if (location.key === 'default') navigate(ROUTES.dashboard, { replace: true })
    else navigate(-1)
  }

  const togglePause = () => {
    if (!session) return
    autoPaused.current = false
    dispatch(session.pausedAt === null ? { type: 'pause', at: Date.now() } : { type: 'resume', at: Date.now() })
    setNow(Date.now())
  }

  const requestExit = () => {
    if (!session || session.reviewed === 0) {
      leave()
      return
    }
    if (session.pausedAt === null) {
      autoPaused.current = true
      dispatch({ type: 'pause', at: Date.now() })
    }
    setExiting(true)
  }

  const keepStudying = () => {
    setExiting(false)
    if (autoPaused.current) {
      autoPaused.current = false
      dispatch({ type: 'resume', at: Date.now() })
      setNow(Date.now())
    }
  }

  const endSession = () => {
    if (!session) return
    setExiting(false)
    safeTrack(() => analytics.capture('study_session_ended_early', { mode, reviewed: session.reviewed }))
    toast.success(t('study.sessionSaved', { count: session.reviewed }))
    leave()
  }

  return {
    ...load,
    mode,
    flipAnimation: preferences.flipAnimation,
    session,
    current,
    intervals,
    elapsedMs,
    summary: session?.finished && session.reviewed ? getSummary(session, elapsedMs) : null,
    remainingDue,
    paused: session?.pausedAt !== null && session?.pausedAt !== undefined,
    exiting,
    reveal: () => dispatch({ type: 'reveal' }),
    rate: (rating: Rating) => void rate(rating),
    togglePause,
    requestExit,
    keepStudying,
    endSession,
    restart: () => void start(),
    goToDashboard: () => navigate(ROUTES.dashboard),
  }
}
