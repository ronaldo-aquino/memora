import { useTranslation } from 'react-i18next'
import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { NAV_ITEMS } from './navigation'

export function BottomNav() {
  const { t } = useTranslation()

  return (
    <nav
      aria-label={t('shell.bottomNavigation')}
      className="fixed inset-x-0 bottom-0 z-30 flex h-18 border-t bg-card/95 px-1.5 pt-1.5 pb-[calc(8px+env(safe-area-inset-bottom))] backdrop-blur-md min-[700px]:hidden"
    >
      {NAV_ITEMS.map(({ id, to, icon: Icon, mobileLabel }) => (
        <NavLink
          key={id}
          to={to}
          className="group flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl text-[11.5px] font-semibold text-muted-foreground aria-[current=page]:text-primary"
        >
          <span
            className={cn(
              'inline-flex h-7.5 w-14 items-center justify-center rounded-full transition-colors group-aria-[current=page]:bg-accent',
              id === 'study' && 'bg-primary text-primary-foreground group-aria-[current=page]:bg-primary',
            )}
          >
            <Icon className="size-5" aria-hidden="true" />
          </span>
          {t(`shell.bottomNav.${mobileLabel}`)}
        </NavLink>
      ))}
    </nav>
  )
}
