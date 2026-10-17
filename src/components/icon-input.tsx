import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

type IconInputProps = ComponentProps<'input'> & {
  icon: LucideIcon
}

export function IconInput({ icon: Icon, className, ...props }: IconInputProps) {
  return (
    <InputGroup className={className}>
      <InputGroupAddon className="pl-3.5">
        <Icon aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput {...props} />
    </InputGroup>
  )
}
