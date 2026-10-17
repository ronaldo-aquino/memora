import { Pause, Play } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'

export function PauseOverlay({ time, onResume }: { time: string; onResume: () => void }) {
  const { t } = useTranslation()

  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-[22px] bg-background/85 p-6 text-center backdrop-blur-sm">
      <span className="inline-flex size-12 items-center justify-center rounded-[14px] bg-accent text-accent-foreground">
        <Pause className="size-6" aria-hidden="true" />
      </span>
      <h2 className="font-heading text-[22px] font-semibold">{t('study.paused.title')}</h2>
      <p className="text-muted-foreground">{t('study.paused.description', { time })}</p>
      <Button size="lg" onClick={onResume} className="mt-1 h-13 rounded-xl px-6 text-base font-semibold">
        <Play aria-hidden="true" />
        {t('study.paused.resume')}
      </Button>
    </div>
  )
}
