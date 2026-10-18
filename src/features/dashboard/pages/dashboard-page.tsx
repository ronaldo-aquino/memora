import { CircleAlert } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useSession } from '@/features/auth'
import { usePreferences } from '@/features/settings'
import { useLanguage } from '@/i18n/use-language'
import { AttentionCard } from '../components/attention-card'
import { ConsistencyCard } from '../components/consistency-card'
import { DashboardWelcome } from '../components/dashboard-welcome'
import { DashboardHeader } from '../components/dashboard-header'
import { DashboardSkeleton } from '../components/dashboard-skeleton'
import { DeckProgressCard } from '../components/deck-progress-card'
import { MasteredCard } from '../components/mastered-card'
import { RecentSessionsCard } from '../components/recent-sessions-card'
import { StatTiles } from '../components/stat-tiles'
import { TodayHero } from '../components/today-hero'
import { WeeklyActivityCard } from '../components/weekly-activity-card'
import { useDashboardSummary } from '../hooks/use-dashboard-summary'
import { getGreeting } from '../lib/dashboard-metrics'
import { formatDayLabel } from '@/lib/format'

export function DashboardPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const { user } = useSession()
  const { status, summary: loaded } = useDashboardSummary()
  const { status: preferencesStatus, preferences } = usePreferences()
  const summary = loaded && preferencesStatus === 'ready' ? { ...loaded, dailyGoal: preferences.dailyGoal } : loaded
  const [now] = useState(() => new Date())
  const firstName = (user?.fullName ?? user?.email ?? '').split(/[\s@]/)[0]

  return (
    <div className="mx-auto w-full max-w-310 px-4 pt-4 pb-26 min-[700px]:px-7 min-[700px]:pt-7 min-[700px]:pb-14 min-[1100px]:px-10 min-[1100px]:pt-8 min-[1100px]:pb-16">
      <DashboardHeader
        dayLabel={formatDayLabel(now, language)}
        greeting={t(`dashboard.greeting.${getGreeting(now.getHours())}`, { name: firstName })}
      />

      {status === 'loading' && <DashboardSkeleton />}

      {status === 'error' && (
        <Alert variant="destructive" className="border-destructive/30 bg-destructive-soft">
          <CircleAlert aria-hidden="true" />
          <AlertDescription>{t('dashboard.loadError')}</AlertDescription>
        </Alert>
      )}

      {summary && summary.decks.length === 0 && <DashboardWelcome />}

      {summary && summary.decks.length > 0 && (
        <>
          <TodayHero summary={summary} language={language} />
          <StatTiles summary={summary} language={language} />
          <div className="grid items-start gap-4 min-[1100px]:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
            <div className="flex min-w-0 flex-col gap-4">
              <WeeklyActivityCard
                activity={summary.weeklyActivity}
                changePercent={summary.weeklyChangePercent}
                language={language}
              />
              <div className="grid gap-4 min-[700px]:grid-cols-[repeat(auto-fit,minmax(280px,1fr))]">
                <ConsistencyCard days={summary.consistency} language={language} />
                <MasteredCard points={summary.mastered} language={language} />
              </div>
              <RecentSessionsCard sessions={summary.recentSessions} now={now} language={language} />
            </div>
            <div className="-order-1 flex min-w-0 flex-col gap-4 min-[1100px]:order-0">
              <AttentionCard decks={summary.decks} now={now} />
              <DeckProgressCard decks={summary.decks} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
