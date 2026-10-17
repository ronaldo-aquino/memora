import { Pause, Play, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

type StudyHeaderProps = {
  title: string
  counter?: string
  progress?: number
  paused?: boolean
  onExit: () => void
  onTogglePause?: () => void
}

export function StudyHeader({ title, counter, progress, paused, onExit, onTogglePause }: StudyHeaderProps) {
  const { t } = useTranslation()

  return (
    <header className="px-3 pt-3 min-[700px]:px-5 min-[700px]:pt-4">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="size-11" aria-label={t('study.exit')} onClick={onExit}>
          <X className="size-5.5" aria-hidden="true" />
        </Button>
        <div className="min-w-0 flex-1 text-center">
          <h1 className="truncate text-[15px] font-semibold min-[700px]:text-base">{title}</h1>
          {counter && <p className="text-[13px] text-muted-foreground">{counter}</p>}
        </div>
        {onTogglePause ? (
          <Button
            variant="ghost"
            size="icon"
            className="size-11"
            aria-label={t(paused ? 'study.resume' : 'study.pause')}
            onClick={onTogglePause}
          >
            {paused ? <Play className="size-5" aria-hidden="true" /> : <Pause className="size-5" aria-hidden="true" />}
          </Button>
        ) : (
          <span className="size-11" aria-hidden="true" />
        )}
      </div>
      {progress !== undefined && <Progress aria-label={t('study.progress')} value={progress} className="mt-2.5 h-1" />}
    </header>
  )
}
