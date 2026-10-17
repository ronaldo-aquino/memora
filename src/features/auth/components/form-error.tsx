import { CircleAlert } from 'lucide-react'
import { FieldError } from '@/components/ui/field'

export function FormError({ children }: { children: string }) {
  return (
    <FieldError className="flex items-center gap-1.5 text-[13px] font-medium">
      <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
      {children}
    </FieldError>
  )
}
