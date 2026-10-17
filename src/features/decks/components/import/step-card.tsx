import { useId, type ReactNode } from 'react'

type StepCardProps = {
  step: number
  title: string
  description?: string
  aside?: ReactNode
  children: ReactNode
}

export function StepCard({ step, title, description, aside, children }: StepCardProps) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="min-w-0 rounded-2xl border bg-card p-5 min-[700px]:p-6">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-foreground text-[13px] font-bold text-background">
            {step}
          </span>
          <div>
            <h2 id={titleId} className="text-[15.5px] font-semibold">
              {title}
            </h2>
            {description && <p className="mt-0.5 text-[13px] text-muted-foreground">{description}</p>}
          </div>
        </div>
        {aside}
      </div>
      {children}
    </section>
  )
}
