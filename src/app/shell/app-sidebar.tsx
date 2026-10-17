import { Flame } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink } from 'react-router'
import { BrandLogo } from '@/components/brand-logo'
import { deckRoute, ROUTES } from '@/config/routes'
import { getRecentDecks, getTotals, type DashboardSummary } from '@/features/dashboard'
import { cn } from '@/lib/utils'
import { NAV_ITEMS } from './navigation'
import { UserAvatar } from './user-avatar'

const RECENT_DECKS_LIMIT = 5

type AppSidebarProps = {
  summary: DashboardSummary | null
  userName: string
  userEmail: string
}

export function AppSidebar({ summary, userName, userEmail }: AppSidebarProps) {
  const { t } = useTranslation()
  const dueCount = summary ? getTotals(summary.decks).dueCount : 0

  return (
    <aside className="hidden w-19 shrink-0 flex-col items-center gap-1 overflow-y-auto border-r bg-secondary px-2.5 py-4 min-[700px]:flex min-[1100px]:w-63 min-[1100px]:items-stretch min-[1100px]:px-3.5 min-[1100px]:py-4.5">
      <Link
        to={ROUTES.dashboard}
        aria-label={t('shell.home')}
        className="rounded-lg px-0 pt-1.5 pb-4 min-[1100px]:px-2.5 min-[1100px]:pb-4.5"
      >
        <BrandLogo showName={false} className="min-[1100px]:hidden" />
        <BrandLogo className="hidden min-[1100px]:flex" />
      </Link>

      <nav aria-label={t('shell.mainNavigation')} className="flex w-full flex-col gap-0.5">
        {NAV_ITEMS.map(({ id, to, icon: Icon }) => (
          <NavLink
            key={id}
            to={to}
            aria-label={t(`shell.nav.${id}`)}
            className={({ isActive }) =>
              cn(
                'group flex h-11 items-center justify-center gap-3 rounded-[10px] px-0 text-[14.5px] font-semibold text-muted-foreground transition-colors hover:bg-foreground/5 hover:text-foreground',
                `min-[1100px]:justify-start min-[1100px]:px-3`,
                isActive && 'bg-card text-foreground shadow-xs ring-1 ring-border',
              )
            }
          >
            <Icon className="size-5 group-aria-[current=page]:text-primary" aria-hidden="true" />
            <span className="hidden min-[1100px]:inline">{t(`shell.nav.${id}`)}</span>
            {id === 'study' && dueCount > 0 && (
              <span className="ml-auto hidden rounded-full bg-accent px-2 py-px text-xs font-bold text-accent-foreground min-[1100px]:inline">
                {dueCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {summary && (
        <div className="hidden flex-col min-[1100px]:flex">
          <p
            id="recent-decks-title"
            className="px-3 pt-5 pb-1.5 text-[11.5px] font-bold tracking-[.07em] text-muted-foreground uppercase"
          >
            {t('shell.recentDecks')}
          </p>
          <ul aria-labelledby="recent-decks-title" className="flex flex-col gap-px">
            {getRecentDecks(summary.decks, RECENT_DECKS_LIMIT).map((deck) => (
              <li key={deck.id}>
                <Link
                  to={deckRoute(deck.id)}
                  className="flex h-9.5 items-center gap-2.5 rounded-[9px] px-3 text-[13.5px] text-muted-foreground hover:bg-foreground/5 hover:text-foreground"
                >
                  <span
                    className="size-2 shrink-0 rounded-[3px]"
                    style={{ backgroundColor: deck.color }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate">{deck.title}</span>
                  {deck.dueCount > 0 && <span className="text-xs font-semibold">{deck.dueCount}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-auto flex w-full flex-col items-center gap-2 pt-4 min-[1100px]:items-stretch">
        {summary && (
          <div
            title={t('shell.streakDays', { count: summary.streakDays })}
            className="flex items-center gap-3 rounded-xl p-2 min-[1100px]:border min-[1100px]:bg-card min-[1100px]:p-3"
          >
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-warning-soft text-warning">
              <Flame className="size-5" aria-hidden="true" />
            </span>
            <span className="hidden min-w-0 flex-col text-[12.5px] leading-snug text-muted-foreground min-[1100px]:flex">
              <strong className="text-sm text-foreground">
                {t('shell.streakDays', { count: summary.streakDays })}
              </strong>
              {t('shell.reviewsToday', { reviewed: summary.reviewedToday, goal: summary.dailyGoal })}
            </span>
          </div>
        )}
        <Link
          to={ROUTES.settings}
          aria-label={userName}
          className="flex items-center justify-center gap-2.5 rounded-[10px] p-2 hover:bg-foreground/5 min-[1100px]:justify-start"
        >
          <UserAvatar name={userName} />
          <span className="hidden min-w-0 flex-col leading-tight min-[1100px]:flex">
            <strong className="text-[13.5px]">{userName}</strong>
            <span className="truncate text-xs text-muted-foreground">{userEmail}</span>
          </span>
        </Link>
      </div>
    </aside>
  )
}
