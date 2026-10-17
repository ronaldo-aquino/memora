import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { matchPath, Outlet, useLocation } from 'react-router'
import { ROUTES } from '@/config/routes'
import { useSession } from '@/features/auth'
import { useDashboardSummary } from '@/features/dashboard'
import { usePreferences } from '@/features/settings'
import { PageHeaderContext, type PageHeader } from '@/providers/page-header'
import { AppSidebar } from './app-sidebar'
import { BottomNav } from './bottom-nav'
import { MobileHeader } from './mobile-header'

export function AppShell() {
  const { t } = useTranslation()
  const { user } = useSession()
  const { summary: loaded } = useDashboardSummary()
  const { status: preferencesStatus, preferences } = usePreferences()
  const summary = loaded && preferencesStatus === 'ready' ? { ...loaded, dailyGoal: preferences.dailyGoal } : loaded
  const { pathname } = useLocation()
  const [pageHeader, setPageHeader] = useState<PageHeader | null>(null)
  const headerContext = useMemo(() => ({ setHeader: setPageHeader }), [])
  const userName = user?.fullName ?? user?.email ?? ''
  const defaultTitle = matchPath({ path: ROUTES.decks, end: false }, pathname)
    ? t('shell.titles.decks')
    : matchPath(ROUTES.settings, pathname)
      ? t('shell.titles.settings')
      : t('shell.titles.dashboard')

  return (
    <PageHeaderContext value={headerContext}>
      <div className="flex h-svh overflow-hidden bg-background text-foreground">
        <AppSidebar summary={summary} userName={userName} userEmail={user?.email ?? ''} />
        <div className="relative min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
          <MobileHeader
            title={pageHeader?.title ?? defaultTitle}
            backTo={pageHeader?.backTo}
            action={pageHeader?.action}
            userName={userName}
          />
          <Outlet />
        </div>
        <BottomNav />
      </div>
    </PageHeaderContext>
  )
}
