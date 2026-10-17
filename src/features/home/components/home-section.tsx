import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type HomeSectionProps = {
  id: string
  eyebrow: string
  title: string
  description?: string
  className?: string
  children: ReactNode
}

export function HomeSection({ id, eyebrow, title, description, className, children }: HomeSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn('scroll-mt-16 py-16 md:py-24', className)}>
      <div className="mx-auto max-w-6xl px-4 md:px-8">
        <div className="mb-10 flex max-w-2xl flex-col gap-3 md:mb-14">
          <span className="text-[13px] font-bold tracking-[.08em] text-primary uppercase">{eyebrow}</span>
          <h2
            id={`${id}-title`}
            className="font-heading text-3xl font-semibold tracking-tight text-balance md:text-[40px]"
          >
            {title}
          </h2>
          {description && <p className="text-lg text-pretty text-muted-foreground">{description}</p>}
        </div>
        {children}
      </div>
    </section>
  )
}
