import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function Kbd({ children, className, hidden }: { children?: ReactNode; className?: string; hidden?: boolean }) {
  return (
    <kbd
      aria-hidden={hidden || undefined}
      className={cn(
        'inline-flex h-6 min-w-6 items-center justify-center rounded-md border border-b-2 bg-card px-1.5 font-sans text-xs font-semibold text-foreground',
        className,
      )}
    >
      {children}
    </kbd>
  )
}
