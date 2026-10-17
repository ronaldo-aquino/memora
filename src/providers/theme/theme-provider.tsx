import { useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { ThemeContext } from './theme-context'
import { THEME_STORAGE_KEY, applyTheme, parseStoredTheme, resolveTheme, type Theme } from './theme'

const DARK_QUERY = '(prefers-color-scheme: dark)'

function subscribeToSystemTheme(callback: () => void) {
  const media = window.matchMedia(DARK_QUERY)
  media.addEventListener('change', callback)
  return () => media.removeEventListener('change', callback)
}

function getSystemPrefersDark() {
  return window.matchMedia(DARK_QUERY).matches
}

type ThemeProviderProps = {
  children: ReactNode
  storageKey?: string
}

export function ThemeProvider({ children, storageKey = THEME_STORAGE_KEY }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => parseStoredTheme(localStorage.getItem(storageKey)))
  const prefersDark = useSyncExternalStore(subscribeToSystemTheme, getSystemPrefersDark)
  const resolvedTheme = resolveTheme(theme, prefersDark)

  useEffect(() => {
    applyTheme(document.documentElement, resolvedTheme)
  }, [resolvedTheme])

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme: (next: Theme) => {
        localStorage.setItem(storageKey, next)
        setThemeState(next)
      },
    }),
    [theme, resolvedTheme, storageKey],
  )

  return <ThemeContext value={value}>{children}</ThemeContext>
}
