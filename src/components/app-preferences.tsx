import { cn } from '@/lib/utils'
import { LanguageSwitcher } from './language-switcher'
import { ThemeToggle } from './theme-toggle'

export function AppPreferences({ className }: { className?: string }) {
  return (
    <div className={cn('flex gap-2', className)}>
      <LanguageSwitcher />
      <ThemeToggle />
    </div>
  )
}
