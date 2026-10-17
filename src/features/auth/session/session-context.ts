import { createContext } from 'react'
import type { AuthUser } from '../api/auth-repository'

export type SessionState =
  | { status: 'loading'; user: null }
  | { status: 'authenticated'; user: AuthUser }
  | { status: 'unauthenticated'; user: null }

export const SessionContext = createContext<SessionState | null>(null)
