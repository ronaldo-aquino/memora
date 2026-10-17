import { Toaster } from 'sonner'
import { useTheme } from '@/providers/theme'

export function AppToaster() {
  const { resolvedTheme } = useTheme()

  return (
    <Toaster
      theme={resolvedTheme}
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast: '!rounded-xl !border-0 !bg-foreground !text-background !font-sans !text-sm',
          icon: '!text-success',
        },
      }}
    />
  )
}
