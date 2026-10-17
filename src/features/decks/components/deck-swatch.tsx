import { getInitials } from '@/lib/initials'
import { cn } from '@/lib/utils'

export function DeckSwatch({ title, color, className }: { title: string; color: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] font-heading text-sm font-bold tracking-wide text-white',
        className,
      )}
      style={{ backgroundColor: color }}
    >
      {getInitials(title)}
    </span>
  )
}
