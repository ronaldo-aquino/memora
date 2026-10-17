import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { RATINGS, type Rating } from '@/lib/scheduling/scheduler'
import { cn } from '@/lib/utils'
import { Kbd } from './kbd'
import { RATING_BUTTON_CLASS, RATING_SOFT_CLASS } from './rating-styles'

type StudyActionsProps = {
  revealed: boolean
  disabled: boolean
  intervals: Record<Rating, string> | null
  onReveal: () => void
  onRate: (rating: Rating) => void
}

export function StudyActions({ revealed, disabled, intervals, onReveal, onRate }: StudyActionsProps) {
  const { t } = useTranslation()

  if (!revealed) {
    return (
      <Button
        size="lg"
        disabled={disabled}
        onClick={onReveal}
        className="h-13 w-full rounded-xl text-base font-semibold"
      >
        {t('study.showAnswer')}
        <Kbd
          hidden
          className="ml-1 border-primary-foreground/30 bg-primary-foreground/15 text-primary-foreground max-[699px]:hidden"
        >
          {t('study.hints.space')}
        </Kbd>
      </Button>
    )
  }

  return (
    <div role="group" aria-label={t('study.rateGroup')} className="grid grid-cols-2 gap-2.5 min-[700px]:grid-cols-4">
      {RATINGS.map((rating, index) => {
        const key = String(index + 1)
        const label = t(`study.ratings.${rating}`)
        return (
          <button
            key={rating}
            type="button"
            disabled={disabled}
            onClick={() => onRate(rating)}
            aria-label={
              intervals
                ? t('study.rateAria', { rating: label, interval: intervals[rating], key })
                : t('study.rateAriaPractice', { rating: label, key })
            }
            className={cn(
              'relative flex h-16 flex-col items-center justify-center gap-0.5 rounded-xl border-[1.5px] transition-colors disabled:opacity-50 min-[700px]:h-18',
              RATING_SOFT_CLASS[rating],
              RATING_BUTTON_CLASS[rating],
            )}
          >
            <Kbd hidden className="absolute top-2 left-2 h-5 min-w-5 text-[11px] max-[699px]:hidden">
              {key}
            </Kbd>
            <span className="text-[15px] font-medium min-[700px]:text-base">{label}</span>
            {intervals && <span className="text-[13.5px] font-semibold">{intervals[rating]}</span>}
          </button>
        )
      })}
    </div>
  )
}
