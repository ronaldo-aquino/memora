import { Layers2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { StudySession } from '../api/dashboard-repository'
import { formatTime, formatWeekday, getRelativeDay } from '@/lib/format'
import { CardEmptyState, DashboardCard } from './dashboard-card'

function accuracyClass(accuracy: number) {
  if (accuracy >= 85) return 'bg-success-soft text-success'
  if (accuracy >= 75) return 'bg-muted text-muted-foreground'
  return 'bg-warning-soft text-warning'
}

type RecentSessionsCardProps = {
  sessions: StudySession[]
  now: Date
  language: string
}

export function RecentSessionsCard({ sessions, now, language }: RecentSessionsCardProps) {
  const { t } = useTranslation()
  const when = (date: Date) => {
    const time = formatTime(date, language)
    const day = getRelativeDay(date, now)
    if (day === 'today') return t('dashboard.sessions.today', { time })
    if (day === 'yesterday') return t('dashboard.sessions.yesterday', { time })
    return t('dashboard.sessions.older', { weekday: formatWeekday(date, language), time })
  }

  if (!sessions.length) {
    return (
      <DashboardCard title={t('dashboard.sessions.title')}>
        <CardEmptyState className="h-28">{t('dashboard.sessions.empty')}</CardEmptyState>
      </DashboardCard>
    )
  }

  return (
    <DashboardCard
      title={t('dashboard.sessions.title')}
      subtitle={t('dashboard.sessions.subtitle', { count: sessions.length })}
    >
      <Table className="mt-2 table-fixed text-[13.5px]">
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className="h-8 w-[52%] pl-0 text-xs min-[700px]:w-[38%]">
              {t('dashboard.sessions.deck')}
            </TableHead>
            <TableHead className="h-8 w-[28%] text-xs min-[700px]:w-[24%]">{t('dashboard.sessions.when')}</TableHead>
            <TableHead className="hidden h-8 w-[12%] text-right text-xs min-[700px]:table-cell">
              {t('dashboard.sessions.cards')}
            </TableHead>
            <TableHead className="h-8 w-[20%] text-right text-xs min-[700px]:w-[14%]">
              {t('dashboard.sessions.accuracy')}
            </TableHead>
            <TableHead className="hidden h-8 w-[12%] pr-0 text-right text-xs min-[700px]:table-cell">
              {t('dashboard.sessions.time')}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {sessions.map((session) => (
            <TableRow key={session.id} className="hover:bg-transparent">
              <TableCell className="py-3 pl-0 font-semibold">
                <span className="flex items-center gap-2.5">
                  <Layers2 className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <span className="truncate">{session.deckTitle}</span>
                </span>
              </TableCell>
              <TableCell className="py-3 text-muted-foreground">{when(session.startedAt)}</TableCell>
              <TableCell className="hidden py-3 text-right min-[700px]:table-cell">{session.cards}</TableCell>
              <TableCell className="py-3 text-right">
                <Badge className={cn('rounded-full font-semibold', accuracyClass(session.accuracy))}>
                  {session.accuracy}%
                </Badge>
              </TableCell>
              <TableCell className="hidden py-3 pr-0 text-right text-muted-foreground min-[700px]:table-cell">
                {t('dashboard.sessions.minutes', { count: session.minutes })}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </DashboardCard>
  )
}
