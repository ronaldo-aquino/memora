import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

type StudyMessageProps = {
  icon: LucideIcon
  title: string
  description: string
  children: ReactNode
}

export function StudyMessage({ icon: Icon, title, description, children }: StudyMessageProps) {
  return (
    <section className="mx-auto flex w-full max-w-130 flex-col items-center gap-4 text-center min-[700px]:rounded-3xl min-[700px]:border min-[700px]:bg-card min-[700px]:p-12">
      <span className="inline-flex size-16 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Icon className="size-7" aria-hidden="true" />
      </span>
      <h2 className="font-heading text-2xl font-semibold tracking-tight min-[700px]:text-3xl">{title}</h2>
      <p className="text-muted-foreground">{description}</p>
      <div className="mt-1 flex w-full flex-col gap-2.5">{children}</div>
    </section>
  )
}
