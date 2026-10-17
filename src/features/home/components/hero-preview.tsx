import { Flame, Target } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

const RATINGS = [
  { key: 'again', className: 'bg-rating-again-soft text-rating-again' },
  { key: 'hard', className: 'bg-rating-hard-soft text-rating-hard' },
  { key: 'good', className: 'bg-rating-good-soft text-rating-good' },
  { key: 'easy', className: 'bg-rating-easy-soft text-rating-easy' },
] as const

const TAG = 'inline-flex h-5.5 items-center self-start rounded-md px-2 text-[11px] font-bold tracking-[.07em] uppercase'

export function HeroPreview() {
  const { t } = useTranslation()

  return (
    <div className="relative mx-auto w-full max-w-[460px] py-10" aria-hidden="true">
      <div className="absolute inset-x-6 top-4 h-[300px] translate-x-6 rotate-5 rounded-3xl border bg-card/60" />
      <div className="absolute inset-x-6 top-6 h-[300px] translate-x-3 rotate-2 rounded-3xl border bg-card/80" />

      <div className="relative flex flex-col gap-4 rounded-3xl border bg-card p-6 text-card-foreground shadow-2xl shadow-primary/10">
        <div className="flex items-center justify-between text-[12.5px] font-medium text-muted-foreground">
          <span>{t('home.preview.deck')}</span>
          <span>{t('home.preview.progress')}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-2/5 rounded-full bg-primary" />
        </div>
        <span className={cn(TAG, 'mt-2 bg-accent text-accent-foreground')}>{t('home.preview.front')}</span>
        <p className="font-serif text-[30px] leading-tight">{t('home.preview.question')}</p>
        <div className="border-t border-dashed" />
        <span className={cn(TAG, 'bg-success-soft text-success')}>{t('home.preview.back')}</span>
        <p className="font-serif text-[22px] leading-tight text-muted-foreground">{t('home.preview.answer')}</p>
        <div className="mt-2 grid grid-cols-4 gap-2">
          {RATINGS.map(({ key, className }) => (
            <span key={key} className={cn('flex flex-col items-center rounded-xl px-1 py-2 text-center', className)}>
              <strong className="text-[13px] font-bold">{t(`home.preview.ratings.${key}`)}</strong>
              <span className="text-[11.5px] font-medium opacity-80">{t(`home.preview.intervals.${key}`)}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="absolute -top-1 -right-2 flex items-center gap-2.5 rounded-2xl border bg-card px-3.5 py-2.5 shadow-lg sm:-right-8">
        <span className="inline-flex size-8 items-center justify-center rounded-lg bg-warning-soft text-warning">
          <Flame className="size-4" />
        </span>
        <span className="text-[13px] leading-tight">
          <strong className="block font-semibold">{t('home.preview.streak')}</strong>
          <span className="text-muted-foreground">{t('home.preview.streakHint')}</span>
        </span>
      </div>

      <div className="absolute -bottom-1 -left-2 flex w-52 flex-col gap-2 rounded-2xl border bg-card px-3.5 py-3 shadow-lg sm:-left-10">
        <span className="flex items-center gap-2 text-[13px] font-semibold">
          <Target className="size-4 text-primary" />
          {t('home.preview.goal')}
          <span className="ml-auto text-muted-foreground">{t('home.preview.goalValue')}</span>
        </span>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full w-[58%] rounded-full bg-success" />
        </div>
      </div>
    </div>
  )
}
