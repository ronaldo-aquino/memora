import { Eye, EyeOff, type LucideIcon } from 'lucide-react'
import { useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { cn } from '@/lib/utils'

type PasswordInputProps = Omit<ComponentProps<'input'>, 'type'> & {
  icon?: LucideIcon
}

export function PasswordInput({ className, icon: Icon, ...props }: PasswordInputProps) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)
  const ToggleIcon = visible ? EyeOff : Eye

  return (
    <InputGroup className={className}>
      {Icon && (
        <InputGroupAddon className="pl-3.5">
          <Icon aria-hidden="true" />
        </InputGroupAddon>
      )}
      <InputGroupInput {...props} type={visible ? 'text' : 'password'} className={cn(!Icon && 'pl-3.5')} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton
          size="icon-sm"
          className="size-10 text-muted-foreground hover:text-foreground active:not-aria-[haspopup]:translate-y-0"
          aria-label={t(visible ? 'password.hide' : 'password.show')}
          onClick={() => setVisible((current) => !current)}
        >
          <ToggleIcon className="size-5" aria-hidden="true" />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
