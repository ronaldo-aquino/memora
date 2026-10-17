import { Check, Clock, Flame, Layers, TrendingUp, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'
import type { DashboardSummary } from '../api/dashboard-repository'
import { estimateReviewMinutes, getGoalPercent, getTotals } from '../lib/dashboard-metrics'
import { formatNumber, splitDuration } from '@/lib/format'

type Tile = {
  key: string
  icon: LucideIcon
  label: string
  value: string
  note: string
  wide?: boolean
}

export function StatTiles({ summary, language }: { summary: DashboardSummary; language: string }) {
  const { t } = useTranslation()
  const { cardCount, dueCount, deckCount } = getTotals(summary.decks)
  const duration = (minutes: number) => t('dashboard.duration', splitDuration(minutes))

  const tiles: Tile[] = [
    {
      key: 'cards',
      icon: Layers,
      label: t('dashboard.stats.totalCards'),
      value: formatNumber(cardCount, language),
      note: t('dashboard.stats.totalCardsNote', { count: deckCount }),
    },
    {
      key: 'due',
      icon: Clock,
      label: t('dashboard.stats.due'),
      value: formatNumber(dueCount, language),
      note: t('dashboard.stats.dueNote', { minutes: estimateReviewMinutes(dueCount) }),
    },
    {
      key: 'reviewed',
      icon: Check,
      label: t('dashboard.stats.reviewed'),
      value: formatNumber(summary.reviewedToday, language),
      note: t('dashboard.stats.reviewedNote', { percent: getGoalPercent(summary.reviewedToday, summary.dailyGoal) }),
    },
    {
      key: 'streak',
      icon: Flame,
      label: t('dashboard.stats.streak'),
      value: t('dashboard.stats.streakValue', { count: summary.streakDays }),
      note: t('dashboard.stats.streakNote', { count: summary.longestStreakDays }),
    },
    {
      key: 'time',
      icon: TrendingUp,
      label: t('dashboard.stats.studyTime'),
      value: duration(summary.totalStudyMinutes),
      note: t('dashboard.stats.studyTimeNote', { duration: duration(summary.weekStudyMinutes) }),
      wide: true,
    },
  ]

  return (
    <div className="mb-4 grid grid-cols-2 gap-3 min-[700px]:grid-cols-[repeat(auto-fit,minmax(176px,1fr))]">
      {tiles.map(({ key, icon: Icon, label, value, note, wide }) => (
        <div
          key={key}
          className={cn(
            'flex flex-col gap-1 rounded-2xl border bg-card px-4.5 py-4',
            wide && 'col-span-2 min-[700px]:col-span-1',
          )}
        >
          <span className="flex items-center gap-2 text-[13px] font-medium text-muted-foreground">
            <Icon className="size-4.25" aria-hidden="true" />
            {label}
          </span>
          <span className="mt-1 font-heading text-[28px] leading-tight font-semibold tracking-tight">{value}</span>
          <span className="text-[12.5px] text-muted-foreground">{note}</span>
        </div>
      ))}
    </div>
  )
}
