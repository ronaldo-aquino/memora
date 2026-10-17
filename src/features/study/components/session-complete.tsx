import { Check, Flame, Play } from 'lucide-react'
import { Trans, useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/i18n/use-language'
import { RATINGS } from '@/lib/scheduling/scheduler'
import { cn } from '@/lib/utils'
import { formatDuration } from '../lib/study-format'
import type { SessionSummary, StudyMode } from '../lib/study-session'
import { RATING_BAR_CLASS } from './rating-styles'

const STRONG_RECALL = 85
const ACTION_CLASS = 'h-13 w-full rounded-xl text-base font-semibold min-[700px]:flex-1'

type SessionCompleteProps = {
  deckTitle: string
  mode: StudyMode
  summary: SessionSummary
  streakDays: number | null
  remainingDue: number
  onContinue: () => void
  onDashboard: () => void
}

export function SessionComplete({
  deckTitle,
  mode,
  summary,
  streakDays,
  remainingDue,
  onContinue,
  onDashboard,
}: SessionCompleteProps) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const total = Math.max(1, summary.reviewed)
  const message = mode === 'practice' ? 'practice' : summary.accuracy >= STRONG_RECALL ? 'strong' : 'weak'
  const stats = [
    { key: 'reviewed', value: String(summary.reviewed) },
    { key: 'accuracy', value: `${summary.accuracy}%` },
    { key: 'time', value: formatDuration(summary.elapsedMs, language) },
  ] as const

  return (
    <section className="mx-auto flex w-full max-w-200 flex-col items-center gap-5 text-center min-[700px]:rounded-3xl min-[700px]:border min-[700px]:bg-card min-[700px]:p-12">
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-success-soft text-success min-[700px]:size-20">
        <Check className="size-7" aria-hidden="true" />
      </span>
      <h1 className="font-heading text-3xl font-semibold tracking-tight min-[700px]:text-4xl">
        {t('study.complete.title')}
      </h1>
      <p className="max-w-130 text-muted-foreground min-[700px]:text-lg">
        {t(`study.complete.${message}`, { deck: deckTitle })}
      </p>

      <div className="grid w-full grid-cols-3 gap-2.5 min-[700px]:gap-3.5">
        {stats.map(({ key, value }) => (
          <div key={key} className="flex flex-col items-center gap-1 rounded-2xl border bg-secondary px-2 py-4">
            <strong className="font-heading text-xl font-semibold min-[700px]:text-2xl">{value}</strong>
            <span className="text-[13px] text-muted-foreground min-[700px]:text-sm">{t(`study.complete.${key}`)}</span>
          </div>
        ))}
      </div>

      <div className="flex w-full flex-col gap-3 text-left">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[14.5px] font-semibold">{t('study.complete.ratedTitle')}</span>
          <span className="text-[13px] text-muted-foreground">
            {t('study.complete.perCard', { time: formatDuration(summary.msPerCard, language) })}
          </span>
        </div>
        <div
          role="img"
          aria-label={t('study.complete.ratedAria', summary.counts)}
          className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full bg-muted"
        >
          {RATINGS.map((rating) =>
            summary.counts[rating] ? (
              <span
                key={rating}
                className={RATING_BAR_CLASS[rating]}
                style={{ width: `${(summary.counts[rating] / total) * 100}%` }}
              />
            ) : null,
          )}
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-[13.5px]" aria-hidden="true">
          {RATINGS.map((rating) => (
            <span key={rating} className="flex items-center gap-1.5">
              <i className={cn('size-2.5 rounded-[3px]', RATING_BAR_CLASS[rating])} />
              {t(`study.ratings.${rating}`)} <span className="text-muted-foreground">{summary.counts[rating]}</span>
            </span>
          ))}
        </div>
      </div>

      {streakDays !== null && (
        <p className="flex w-full items-center gap-3 rounded-xl bg-warning-soft px-4 py-3.5 text-left text-[14.5px] text-warning">
          <Flame className="size-5 shrink-0" aria-hidden="true" />
          <span>
            <Trans
              i18nKey="study.complete.streak"
              values={{
                count: streakDays,
                next: remainingDue
                  ? t('study.complete.stillDue', { count: remainingDue })
                  : t('study.complete.cleared'),
              }}
              components={{ strong: <strong className="font-semibold" /> }}
            />
          </span>
        </p>
      )}

      <div className="flex w-full flex-col-reverse gap-2.5 min-[700px]:flex-row">
        <Button variant="outline" size="lg" className={ACTION_CLASS} onClick={onDashboard}>
          {t('study.complete.backToDashboard')}
        </Button>
        <Button size="lg" className={ACTION_CLASS} onClick={onContinue}>
          <Play aria-hidden="true" />
          {t('study.complete.continue')}
        </Button>
      </div>
    </section>
  )
}
