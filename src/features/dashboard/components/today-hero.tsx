import { CalendarDays, Layers, Play } from 'lucide-react'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { ROUTES } from '@/config/routes'
import type { DashboardSummary } from '../api/dashboard-repository'
import { estimateReviewMinutes, getGoalPercent, getNextDeck, getTotals } from '../lib/dashboard-metrics'
import { formatNumber } from '@/lib/format'

type TodayHeroProps = {
  summary: DashboardSummary
  language: string
}

export function TodayHero({ summary, language }: TodayHeroProps) {
  const { t } = useTranslation()
  const { dueCount, dueDeckCount } = getTotals(summary.decks)
  const nextDeck = getNextDeck(summary.decks)
  const caughtUp = dueCount === 0

  return (
    <section
      aria-label={t('dashboard.hero.kicker')}
      className="mb-4 flex flex-wrap items-end justify-between gap-7 rounded-[20px] bg-showcase px-7.5 py-7 text-showcase-foreground"
    >
      <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-2">
        <p className="flex items-center gap-2 text-[13px] font-semibold text-showcase-accent">
          <CalendarDays className="size-4" aria-hidden="true" />
          {t('dashboard.hero.kicker')}
        </p>
        <h2 className="font-heading text-[34px] leading-[1.05] font-semibold tracking-tight min-[700px]:text-[40px]">
          {caughtUp
            ? t('dashboard.hero.caughtUpTitle')
            : t('dashboard.hero.title', { count: dueCount, formatParams: { count: { lng: language } } })}
        </h2>
        <p className="max-w-130 text-[15px] text-showcase-muted">
          {caughtUp
            ? t('dashboard.hero.caughtUpDescription')
            : t('dashboard.hero.description', {
                minutes: t('dashboard.hero.minutes', { count: estimateReviewMinutes(dueCount) }),
                decks: t('dashboard.hero.decks', { count: dueDeckCount }),
                streak: summary.streakDays
                  ? t('dashboard.hero.keepStreak', { count: summary.streakDays })
                  : t('dashboard.hero.startStreak'),
              })}
        </p>
        <div className="mt-3 flex max-w-105 flex-col gap-2">
          <div className="flex justify-between text-[13px] text-showcase-muted">
            <span>{t('dashboard.hero.goal')}</span>
            <span>
              <Trans
                i18nKey="dashboard.hero.goalProgress"
                values={{ reviewed: formatNumber(summary.reviewedToday, language), goal: summary.dailyGoal }}
                components={{ strong: <strong className="text-showcase-foreground" /> }}
              />
            </span>
          </div>
          <Progress
            aria-label={t('dashboard.hero.goalAria')}
            value={getGoalPercent(summary.reviewedToday, summary.dailyGoal)}
            className="h-1.5 bg-showcase-foreground/16 *:data-[slot=progress-indicator]:bg-showcase-foreground"
          />
        </div>
      </div>
      <div className="flex flex-col items-start gap-2.5">
        <Button
          asChild
          size="lg"
          className="h-13 rounded-xl bg-showcase-card px-6 text-base font-semibold text-showcase-card-foreground hover:bg-showcase-tag"
        >
          {caughtUp ? (
            <Link to={ROUTES.decks}>
              <Layers aria-hidden="true" />
              {t('dashboard.hero.browseDecks')}
            </Link>
          ) : (
            <Link to={ROUTES.study}>
              <Play aria-hidden="true" />
              {t('dashboard.hero.start')}
            </Link>
          )}
        </Button>
        {nextDeck && (
          <span className="text-[13px] text-showcase-muted/80">
            {t('dashboard.hero.startsWith', { deck: nextDeck.title, count: nextDeck.dueCount })}
          </span>
        )}
      </div>
    </section>
  )
}
