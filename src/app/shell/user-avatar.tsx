import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitials } from '@/lib/initials'
import { cn } from '@/lib/utils'

export function UserAvatar({ name, className }: { name: string; className?: string }) {
  return (
    <Avatar className={cn('size-9', className)}>
      <AvatarFallback className="bg-accent text-[13px] font-bold text-accent-foreground">
        {getInitials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
