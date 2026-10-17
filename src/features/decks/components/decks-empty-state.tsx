import { Layers2 } from 'lucide-react'
import type { ReactNode } from 'react'

type DecksEmptyStateProps = {
  title: string
  description: string
  action: ReactNode
}

export function DecksEmptyState({ title, description, action }: DecksEmptyStateProps) {
  return (
    <section className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-14 text-center">
      <div className="relative mb-2 h-25 w-33" aria-hidden="true">
        <span className="absolute top-5.5 left-1.5 h-16.5 w-24 -rotate-8 rounded-xl border-[1.5px] border-input bg-secondary" />
        <span className="absolute top-4 left-7.5 h-16.5 w-24 rotate-6 rounded-xl border-[1.5px] border-input bg-secondary" />
        <span className="absolute top-7 left-4.5 flex h-16.5 w-24 items-center justify-center rounded-xl border-[1.5px] border-primary bg-card text-primary">
          <Layers2 className="size-6.5" />
        </span>
      </div>
      <h2 className="font-heading text-[22px] font-semibold">{title}</h2>
      <p className="max-w-105 text-muted-foreground">{description}</p>
      <div className="mt-1.5">{action}</div>
    </section>
  )
}
