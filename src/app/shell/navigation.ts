import { House, Layers2, Play, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import { ROUTES } from '@/config/routes'

export type NavItem = {
  id: 'dashboard' | 'decks' | 'study' | 'settings'
  to: string
  icon: LucideIcon
  mobileLabel: 'home' | 'decks' | 'study' | 'account'
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', to: ROUTES.dashboard, icon: House, mobileLabel: 'home' },
  { id: 'decks', to: ROUTES.decks, icon: Layers2, mobileLabel: 'decks' },
  { id: 'study', to: ROUTES.study, icon: Play, mobileLabel: 'study' },
  { id: 'settings', to: ROUTES.settings, icon: SlidersHorizontal, mobileLabel: 'account' },
]
