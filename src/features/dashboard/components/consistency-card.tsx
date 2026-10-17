import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import type { ConsistencyDay } from '../api/dashboard-repository'
import { getConsistency, getConsistencyLevel, type ConsistencyLevel } from '../lib/dashboard-metrics'
import { formatShortDate, formatWeekday } from '@/lib/format'
import { DashboardCard } from './dashboard-card'

const LEVEL_CLASS: Record<ConsistencyLevel, string> = {
  0: 'bg-heat-0',
  1: 'bg-heat-1',
  2: 'bg-heat-2',
  3: 'bg-heat-3',
  4: 'bg-heat-4',
}
const LEVELS: ConsistencyLevel[] = [0, 1, 2, 3, 4]
const DAYS_PER_WEEK = 7

export function ConsistencyCard({ days, language }: { days: ConsistencyDay[]; language: string }) {
  const { t } = useTranslation()
  const { studiedDays, totalDays, percent } = getConsistency(days)
  const counts = { studied: studiedDays, total: totalDays }
  const dayLabel = (day: ConsistencyDay) => {
    const date = `${formatWeekday(day.date, language)}, ${formatShortDate(day.date, language)}`
    return day.cardsReviewed
      ? t('dashboard.consistency.dayCards', { date, count: day.cardsReviewed })
      : t('dashboard.consistency.dayEmpty', { date })
  }

  return (
    <DashboardCard
      title={t('dashboard.consistency.title')}
      subtitle={t('dashboard.consistency.subtitle', { weeks: Math.ceil(totalDays / DAYS_PER_WEEK) })}
      aside={
        <Badge className="h-6 rounded-full bg-success-soft px-2.5 text-[12.5px] font-semibold text-success">
          {t('dashboard.consistency.badge', { percent })}
        </Badge>
      }
    >
      <div
        role="img"
        aria-label={t('dashboard.consistency.aria', counts)}
        className="mt-4 grid [grid-auto-columns:minmax(0,1fr)] grid-flow-col grid-rows-7 gap-1"
      >
        {days.map((day) => (
          <Tooltip key={day.date.toISOString()}>
            <TooltipTrigger asChild>
              <span
                className={cn(
                  'aspect-square rounded-[3px] hover:ring-2 hover:ring-ring/50',
                  LEVEL_CLASS[getConsistencyLevel(day.cardsReviewed)],
                )}
              />
            </TooltipTrigger>
            <TooltipContent sideOffset={4}>{dayLabel(day)}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-muted-foreground">
        <span>{t('dashboard.consistency.studied', counts)}</span>
        <span className="flex items-center gap-1" aria-hidden="true">
          {t('dashboard.consistency.less')}
          {LEVELS.map((level) => (
            <span key={level} className={cn('size-2.75 rounded-[3px]', LEVEL_CLASS[level])} />
          ))}
          {t('dashboard.consistency.more')}
        </span>
      </div>
    </DashboardCard>
  )
}
