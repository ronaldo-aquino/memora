import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { ROUTES } from '@/config/routes'
import { cn } from '@/lib/utils'

type HomeCtaProps = {
  authenticated: boolean
  className?: string
}

export function HomeCta({ authenticated, className }: HomeCtaProps) {
  const { t } = useTranslation()

  return (
    <Button asChild size="lg" className={cn('h-13 gap-2 rounded-xl px-6 text-base font-semibold', className)}>
      <Link to={authenticated ? ROUTES.dashboard : ROUTES.signUp}>
        {authenticated ? t('home.nav.openApp') : t('home.hero.primary')}
        <ArrowRight aria-hidden="true" />
      </Link>
    </Button>
  )
}
