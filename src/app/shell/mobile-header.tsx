import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { BrandLogo } from '@/components/brand-logo'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'
import { UserAvatar } from './user-avatar'

type MobileHeaderProps = {
  title: string
  userName: string
  backTo?: string
  action?: ReactNode
}

export function MobileHeader({ title, userName, backTo, action }: MobileHeaderProps) {
  const { t } = useTranslation()

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-1.5 border-b bg-background/90 pr-1.5 pl-3 backdrop-blur-md min-[700px]:hidden">
      {backTo ? (
        <Button asChild variant="ghost" size="icon" className="-ml-1.5 size-10">
          <Link to={backTo} aria-label={t('shell.back')}>
            <ArrowLeft className="size-5" aria-hidden="true" />
          </Link>
        </Button>
      ) : (
        <BrandLogo showName={false} className="[&_svg]:size-6.5" />
      )}
      <span className="min-w-0 flex-1 truncate font-heading text-lg font-semibold tracking-tight">{title}</span>
      {action}
      <Link to={ROUTES.settings} aria-label={t('shell.nav.settings')} className="rounded-full p-1.5">
        <UserAvatar name={userName} className="size-8" />
      </Link>
    </header>
  )
}
