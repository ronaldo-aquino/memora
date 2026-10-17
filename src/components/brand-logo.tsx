import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

type BrandLogoProps = {
  className?: string
  showName?: boolean
  tone?: 'default' | 'showcase'
}

export function BrandLogo({ className, showName = true, tone = 'default' }: BrandLogoProps) {
  const { t } = useTranslation()

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 32 32" className="size-7.5 shrink-0" aria-hidden="true">
        <rect
          x="4"
          y="9"
          width="18"
          height="19"
          rx="4"
          className={tone === 'showcase' ? 'fill-showcase-brand-soft' : 'fill-brand-soft'}
        />
        <rect x="10" y="4" width="18" height="19" rx="4" className="fill-primary" />
        <path
          d="M15 13.5l3 3 5.5-6"
          className="fill-none stroke-primary-foreground"
          strokeWidth={2.4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={cn('font-heading text-xl font-bold tracking-tight', !showName && 'sr-only')}>
        {t('app.name')}
      </span>
    </div>
  )
}
