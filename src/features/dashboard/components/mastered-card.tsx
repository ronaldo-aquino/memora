import { useTranslation } from 'react-i18next'
import { Area, AreaChart, XAxis, YAxis } from 'recharts'
import { ChartContainer, ChartTooltip, type ChartConfig } from '@/components/ui/chart'
import type { MasteredPoint } from '../api/dashboard-repository'
import { getMasteredProgress } from '../lib/dashboard-metrics'
import { formatNumber, formatShortDate } from '@/lib/format'
import { BigNumber, CardEmptyState, DashboardCard } from './dashboard-card'

const CHART_CONFIG = {
  mastered: { color: 'var(--chart-2)' },
} satisfies ChartConfig

export function MasteredCard({ points, language }: { points: MasteredPoint[]; language: string }) {
  const { t } = useTranslation()
  const { current, gain, since } = getMasteredProgress(points)
  const data = points.map((point) => ({ ...point, label: formatShortDate(point.weekStart, language) }))
  const weeks = points.length
  const ticks = data.filter((_, index) => index % 2 === 1).map((point) => point.label)

  if (!weeks) {
    return (
      <DashboardCard title={t('dashboard.mastered.title')} subtitle={t('dashboard.mastered.subtitleEmpty')}>
        <CardEmptyState className="h-42.5">{t('dashboard.mastered.empty')}</CardEmptyState>
      </DashboardCard>
    )
  }

  return (
    <DashboardCard
      title={t('dashboard.mastered.title')}
      subtitle={t('dashboard.mastered.subtitle', { weeks })}
      aside={
        <BigNumber value={formatNumber(current, language)}>
          <span className="font-semibold text-success">{t('dashboard.mastered.gain', { count: gain })}</span>{' '}
          {since && t('dashboard.mastered.since', { date: formatShortDate(since, language) })}
        </BigNumber>
      }
    >
      <div
        role="img"
        aria-label={t('dashboard.mastered.aria', { from: points[0]?.mastered, to: current, weeks })}
        className="mt-4.5"
      >
        <ChartContainer config={CHART_CONFIG} className="aspect-auto h-42.5 w-full" aria-hidden="true">
          <AreaChart data={data} margin={{ left: 8, right: 8, top: 12 }}>
            <YAxis hide domain={[300, 900]} />
            <XAxis dataKey="label" ticks={ticks} tickLine={false} axisLine={false} fontSize={11.5} />
            <ChartTooltip
              content={({ active, payload }) =>
                active && payload?.[0] ? (
                  <div className="rounded-lg bg-foreground px-2.5 py-1.5 text-xs text-background">
                    <strong className="block text-[13px]">
                      {t('dashboard.mastered.tooltip', { count: payload[0].payload.mastered })}
                    </strong>
                    {payload[0].payload.label}
                  </div>
                ) : null
              }
            />
            <Area
              dataKey="mastered"
              type="linear"
              stroke="var(--color-mastered)"
              strokeWidth={2}
              fill="var(--color-mastered)"
              fillOpacity={0.07}
              dot={{ r: 4, strokeWidth: 2, fill: 'var(--card)' }}
              activeDot={{ r: 5, fill: 'var(--color-mastered)' }}
            />
          </AreaChart>
        </ChartContainer>
      </div>
    </DashboardCard>
  )
}
