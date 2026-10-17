import { useId, type ReactNode } from 'react'

export function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId} className="overflow-hidden rounded-2xl border bg-card text-card-foreground">
      <h2 id={titleId} className="px-5 pt-4.5 pb-1.5 text-[15.5px] font-semibold">
        {title}
      </h2>
      <div className="divide-y">{children}</div>
    </section>
  )
}

type SettingRowProps = {
  label: string
  description: string
  labelFor?: string
  stackOnMobile?: boolean
  children: ReactNode
}

export function SettingRow({ label, description, labelFor, stackOnMobile, children }: SettingRowProps) {
  const Label = labelFor ? 'label' : 'div'

  return (
    <div
      className={
        stackOnMobile
          ? 'flex items-center justify-between gap-4 px-5 py-4 max-[699px]:flex-col max-[699px]:items-stretch max-[699px]:gap-3'
          : 'flex items-center justify-between gap-4 px-5 py-4'
      }
    >
      <Label {...(labelFor ? { htmlFor: labelFor } : {})} className="min-w-0">
        <strong className="block text-[14.5px] font-semibold">{label}</strong>
        <span className="text-[13px] text-muted-foreground">{description}</span>
      </Label>
      <div className="flex shrink-0 justify-end">{children}</div>
    </div>
  )
}
