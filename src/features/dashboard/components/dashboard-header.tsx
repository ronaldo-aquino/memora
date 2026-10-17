import { CreateDeckDialog } from '@/features/decks'

type DashboardHeaderProps = {
  dayLabel: string
  greeting: string
}

export function DashboardHeader({ dayLabel, greeting }: DashboardHeaderProps) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-4 min-[700px]:mb-6">
      <div>
        <p className="mb-1 text-[13px] font-semibold text-muted-foreground">{dayLabel}</p>
        <h1 className="font-heading text-2xl leading-tight font-semibold tracking-tight min-[700px]:text-3xl">
          {greeting}
        </h1>
      </div>
      <div className="hidden min-[700px]:flex">
        <CreateDeckDialog />
      </div>
    </div>
  )
}
