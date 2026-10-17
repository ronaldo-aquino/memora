import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

type DashboardCardProps = {
  title: string
  subtitle?: string
  aside?: ReactNode
  children: ReactNode
  className?: string
}

export function DashboardCard({ title, subtitle, aside, children, className }: DashboardCardProps) {
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className={cn('min-w-0 rounded-2xl border bg-card p-5 text-card-foreground', className)}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id={titleId} className="text-[15.5px] leading-snug font-semibold">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-[13px] text-muted-foreground">{subtitle}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}

export function BigNumber({ value, children }: { value: string; children: ReactNode }) {
  return (
    <div className="text-right">
      <strong className="block font-heading text-[22px] leading-tight font-semibold">{value}</strong>
      <span className="text-[12.5px] text-muted-foreground">{children}</span>
    </div>
  )
}
