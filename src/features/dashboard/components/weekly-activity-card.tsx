import { useTranslation } from 'react-i18next'
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart'
import type { DailyActivity } from '../api/dashboard-repository'
import { getWeekTotal } from '../lib/dashboard-metrics'
import { formatNumber, formatShortDate, formatWeekday } from '@/lib/format'
import { BigNumber, CardEmptyState, DashboardCard } from './dashboard-card'

const CHART_CONFIG = {
  cardsReviewed: { color: 'var(--chart-1)' },
} satisfies ChartConfig

const MIN_SCALE = 80

type WeeklyActivityCardProps = {
  activity: DailyActivity[]
  changePercent: number
  language: string
}

export function WeeklyActivityCard({ activity, changePercent, language }: WeeklyActivityCardProps) {
  const { t } = useTranslation()
  const lastIndex = activity.length - 1
  const data = activity.map((day, index) => ({
    ...day,
    label: index === lastIndex ? t('dashboard.weekly.today') : formatWeekday(day.date, language),
    fullDate: formatShortDate(day.date, language),
  }))
  const max = Math.max(MIN_SCALE, Math.ceil(Math.max(...activity.map((day) => day.cardsReviewed)) / 20) * 20)
  const description = data.map((day) => `${day.label}: ${day.cardsReviewed}`).join(', ')
  const total = getWeekTotal(activity)

  return (
    <DashboardCard
      title={t('dashboard.weekly.title')}
      subtitle={t('dashboard.weekly.subtitle')}
      aside={
        <BigNumber value={t('dashboard.weekly.total', { count: formatNumber(total, language) })}>
          {total > 0 && (
            <>
              <span className="font-semibold text-success">
                {t('dashboard.weekly.change', { percent: changePercent })}
              </span>{' '}
              {t('dashboard.weekly.changeSuffix')}
            </>
          )}
        </BigNumber>
      }
    >
      {total === 0 ? (
        <CardEmptyState className="h-52.5">{t('dashboard.weekly.empty')}</CardEmptyState>
      ) : (
        <div role="img" aria-label={t('dashboard.weekly.aria', { days: description })} className="mt-4.5">
          <ChartContainer config={CHART_CONFIG} className="aspect-auto h-52.5 w-full" aria-hidden="true">
            <BarChart data={data} margin={{ left: -24, right: 0, top: 8 }}>
              <CartesianGrid vertical={false} strokeDasharray="4 4" />
              <YAxis ticks={[0, max / 2, max]} domain={[0, max]} tickLine={false} axisLine={false} fontSize={11.5} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
              <ChartTooltip
                cursor={false}
                content={({ active, payload }) =>
                  active && payload?.[0] ? (
                    <div className="rounded-lg bg-foreground px-2.5 py-1.5 text-xs text-background">
                      <strong className="block text-[13px]">
                        {t('dashboard.weekly.tooltip', { count: payload[0].payload.cardsReviewed })}
                      </strong>
                      {payload[0].payload.fullDate} ·{' '}
                      {t('dashboard.weekly.tooltipMinutes', { minutes: payload[0].payload.minutes })}
                    </div>
                  ) : null
                }
              />
              <Bar dataKey="cardsReviewed" radius={[4, 4, 0, 0]} maxBarSize={38}>
                {data.map((day, index) => (
                  <Cell key={day.date.toISOString()} fill={index === lastIndex ? 'var(--chart-2)' : 'var(--chart-1)'} />
                ))}
              </Bar>
            </BarChart>
          </ChartContainer>
        </div>
      )}
    </DashboardCard>
  )
}
