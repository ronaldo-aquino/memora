import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

export function SideTag({ side, className }: { side: 'front' | 'back'; className?: string }) {
  const { t } = useTranslation()

  return (
    <span
      className={cn(
        'inline-flex h-5.5 shrink-0 items-center rounded-md px-2 text-[11px] font-bold tracking-[.07em] uppercase',
        side === 'front' ? 'bg-accent text-accent-foreground' : 'bg-success-soft text-success',
        className,
      )}
    >
      {t(side === 'front' ? 'decks.editor.front' : 'decks.editor.back')}
    </span>
  )
}
