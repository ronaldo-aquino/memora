import { CircleAlert, Layers2, PartyPopper } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, useParams, useSearchParams } from 'react-router'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { deckRoute, practiceDeckRoute, ROUTES } from '@/config/routes'
import { useDashboardSummary } from '@/features/dashboard'
import { useLanguage } from '@/i18n/use-language'
import { cn } from '@/lib/utils'
import { ExitSessionDialog } from '../components/exit-session-dialog'
import { KeyboardHints } from '../components/keyboard-hints'
import { PauseOverlay } from '../components/pause-overlay'
import { SessionComplete } from '../components/session-complete'
import { StudyActions } from '../components/study-actions'
import { StudyCard } from '../components/study-card'
import { StudySkeleton } from '../components/study-skeleton'
import { StudyHeader } from '../components/study-header'
import { StudyMessage } from '../components/study-message'
import { StudyMeta } from '../components/study-meta'
import { useStudyKeyboard } from '../hooks/use-study-keyboard'
import { useStudySession } from '../hooks/use-study-session'
import { formatClock } from '../lib/study-format'
import type { StudyMode } from '../lib/study-session'

const ACTION_CLASS = 'h-13 w-full rounded-xl text-base font-semibold'

export function StudyPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { deckId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const mode: StudyMode = searchParams.get('mode') === 'practice' ? 'practice' : 'review'
  const study = useStudySession(deckId, mode)
  const { summary: dashboard } = useDashboardSummary()
  const { session, current, deck } = study
  const inSession = Boolean(session && current)
  const clock = formatClock(study.elapsedMs, language)

  useStudyKeyboard({
    enabled: inSession && !study.exiting,
    revealed: Boolean(session?.revealed),
    paused: study.paused,
    onReveal: study.reveal,
    onRate: study.rate,
    onTogglePause: study.togglePause,
    onExit: study.requestExit,
  })

  if (study.status === 'loading') return <StudySkeleton />

  return (
    <div className="flex h-svh flex-col overflow-y-auto bg-background text-foreground">
      <StudyHeader
        title={deck?.title ?? t('study.title')}
        counter={
          session && current
            ? t('study.counter', { index: session.index + 1, total: session.queue.length, time: clock })
            : undefined
        }
        progress={session && current ? (session.index / session.queue.length) * 100 : undefined}
        paused={study.paused}
        onExit={study.requestExit}
        onTogglePause={inSession ? study.togglePause : undefined}
      />

      <main
        className={cn(
          'mx-auto flex w-full max-w-180 flex-1 flex-col gap-4 px-4 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] min-[700px]:justify-center min-[700px]:gap-5 min-[700px]:py-8',
          inSession ? 'min-h-0' : 'shrink-0',
        )}
      >
        {study.status === 'error' && (
          <Alert variant="destructive" className="border-destructive/30 bg-destructive-soft">
            <CircleAlert aria-hidden="true" />
            <AlertDescription>{t('study.loadError')}</AlertDescription>
          </Alert>
        )}

        {study.status === 'notFound' && (
          <StudyMessage icon={Layers2} title={t('study.notFound.title')} description={t('study.notFound.description')}>
            <Button asChild variant="outline" size="lg" className={ACTION_CLASS}>
              <Link to={ROUTES.decks}>{t('study.notFound.back')}</Link>
            </Button>
          </StudyMessage>
        )}

        {study.status === 'ready' && session && current && (
          <>
            <StudyMeta remaining={session.queue.length - session.index} counts={session.counts} mode={mode} />
            <div className="relative flex min-h-72 flex-1 min-[700px]:h-100 min-[700px]:flex-none">
              <StudyCard
                key={`${current.id}-${session.index}`}
                front={current.front}
                back={current.back}
                deckTitle={study.deck.title}
                revealed={session.revealed}
                animate={study.flipAnimation}
                onReveal={study.reveal}
              />
              {study.paused && !study.exiting && <PauseOverlay time={clock} onResume={study.togglePause} />}
            </div>
            <StudyActions
              revealed={session.revealed}
              disabled={study.paused}
              intervals={study.intervals}
              onReveal={study.reveal}
              onRate={study.rate}
            />
            <KeyboardHints />
          </>
        )}

        {study.status === 'ready' && session && !current && study.summary && (
          <SessionComplete
            deckTitle={study.deck.title}
            mode={mode}
            summary={study.summary}
            streakDays={dashboard?.streakDays ?? null}
            remainingDue={study.remainingDue}
            onContinue={study.restart}
            onDashboard={study.goToDashboard}
          />
        )}

        {study.status === 'ready' && session && !current && !study.summary && study.totalCards === 0 && (
          <StudyMessage
            icon={Layers2}
            title={t('study.emptyDeck.title')}
            description={t('study.emptyDeck.description')}
          >
            <Button asChild size="lg" className={ACTION_CLASS}>
              <Link to={deckRoute(study.deck.id)}>{t('study.emptyDeck.action')}</Link>
            </Button>
            <Button variant="outline" size="lg" className={ACTION_CLASS} onClick={study.goToDashboard}>
              {t('study.caughtUp.backToDashboard')}
            </Button>
          </StudyMessage>
        )}

        {study.status === 'ready' && session && !current && !study.summary && study.totalCards > 0 && (
          <StudyMessage
            icon={PartyPopper}
            title={t('study.caughtUp.title')}
            description={t('study.caughtUp.description', { deck: study.deck.title })}
          >
            <Button asChild size="lg" className={ACTION_CLASS}>
              <Link to={practiceDeckRoute(study.deck.id)} reloadDocument={mode === 'practice'}>
                {t('study.caughtUp.practice')}
              </Link>
            </Button>
            <Button variant="outline" size="lg" className={ACTION_CLASS} onClick={study.goToDashboard}>
              {t('study.caughtUp.backToDashboard')}
            </Button>
          </StudyMessage>
        )}
      </main>

      <ExitSessionDialog
        open={study.exiting}
        reviewed={session?.reviewed ?? 0}
        total={session?.queue.length ?? 0}
        onKeep={study.keepStudying}
        onEnd={study.endSession}
      />
    </div>
  )
}
