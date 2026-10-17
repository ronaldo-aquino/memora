import { useTranslation } from 'react-i18next'
import { Badge } from '@/components/ui/badge'
import { RATINGS } from '@/lib/scheduling/scheduler'
import { cn } from '@/lib/utils'
import type { RatingCounts, StudyMode } from '../lib/study-session'
import { RATING_SOFT_CLASS } from './rating-styles'

type StudyMetaProps = {
  remaining: number
  counts: RatingCounts
  mode: StudyMode
}

export function StudyMeta({ remaining, counts, mode }: StudyMetaProps) {
  const { t } = useTranslation()
  const badge = 'h-6 rounded-full px-2.5 text-[12.5px] font-semibold'

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5">
      {mode === 'practice' && (
        <Badge className={cn(badge, 'bg-accent text-accent-foreground')}>{t('study.practiceBadge')}</Badge>
      )}
      <Badge className={cn(badge, 'bg-muted text-muted-foreground')}>
        {t('study.remaining', { count: remaining })}
      </Badge>
      {RATINGS.map((rating) => (
        <Badge key={rating} className={cn(badge, RATING_SOFT_CLASS[rating])}>
          {t(`study.ratings.${rating}`)} {counts[rating]}
        </Badge>
      ))}
    </div>
  )
}
