import { createContext, type ReactNode } from 'react'

export type PageHeader = {
  title: string
  backTo?: string
  action?: ReactNode
}

export type PageHeaderContextValue = {
  setHeader: (header: PageHeader | null) => void
}

export const PageHeaderContext = createContext<PageHeaderContextValue | null>(null)
