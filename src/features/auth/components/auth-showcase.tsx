import { Clock, TrendingUp, Upload } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { BrandLogo } from '@/components/brand-logo'
import { cn } from '@/lib/utils'

const BENEFITS = [
  { key: 'timed', Icon: Clock },
  { key: 'decks', Icon: Upload },
  { key: 'progress', Icon: TrendingUp },
] as const

const RATINGS = [
  { key: 'again', className: 'bg-rating-again-soft text-rating-again' },
  { key: 'hard', className: 'bg-rating-hard-soft text-rating-hard' },
  { key: 'good', className: 'bg-rating-good-soft text-rating-good' },
  { key: 'easy', className: 'bg-rating-easy-soft text-rating-easy' },
] as const

const STACKED_CARD = 'absolute left-0 right-10 h-40 rounded-[18px]'

export function AuthShowcase({ className }: { className?: string }) {
  const { t } = useTranslation()

  return (
    <aside
      className={cn(
        'flex-col justify-between gap-9 overflow-hidden bg-showcase px-12 py-11 text-showcase-text',
        className,
      )}
    >
      <BrandLogo tone="showcase" className="text-showcase-foreground" />

      <div className="flex max-w-[460px] flex-col gap-4">
        <h2 className="font-heading text-[44px] leading-[1.05] font-semibold tracking-tight text-showcase-foreground">
          {t('authShowcase.headline')}
        </h2>
        <p className="text-base text-showcase-muted">{t('authShowcase.description')}</p>
        <ul className="mt-2 flex flex-col gap-3.5">
          {BENEFITS.map(({ key, Icon }) => (
            <li key={key} className="flex items-start gap-3 text-[14.5px]">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-showcase-foreground/8 text-showcase-accent">
                <Icon className="size-4" aria-hidden="true" />
              </span>
              <span>
                <strong className="block font-semibold text-showcase-foreground">
                  {t(`authShowcase.benefits.${key}.title`)}
                </strong>
                {t(`authShowcase.benefits.${key}.description`)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative h-[210px] max-w-[420px]" aria-hidden="true">
        <div
          className={cn(
            STACKED_CARD,
            'top-0 translate-x-[30px] -rotate-4 border border-showcase-foreground/8 bg-showcase-subtle opacity-50',
          )}
        />
        <div
          className={cn(
            STACKED_CARD,
            'top-2.5 translate-x-3.5 -rotate-[1.5deg] border border-showcase-foreground/8 bg-showcase-subtle opacity-75',
          )}
        />
        <div
          className={cn(
            STACKED_CARD,
            'top-6 flex flex-col gap-2.5 bg-showcase-card px-5 py-4.5 text-showcase-card-foreground shadow-2xl',
          )}
        >
          <span className="inline-flex h-5.5 items-center self-start rounded-md bg-showcase-tag px-2 text-[11px] font-bold tracking-[.07em] text-showcase-tag-foreground uppercase">
            {t('authShowcase.card.front')}
          </span>
          <p className="font-serif text-[26px] leading-tight">{t('authShowcase.card.example')}</p>
          <div className="mt-auto flex flex-wrap gap-1.5">
            {RATINGS.map(({ key, className: ratingClassName }) => (
              <span key={key} className={cn('rounded-[7px] px-2 py-1 text-[11.5px] font-bold', ratingClassName)}>
                {t(`authShowcase.card.${key}`)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}
