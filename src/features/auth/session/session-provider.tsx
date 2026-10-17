import { useEffect, useState, type ReactNode } from 'react'
import { useServices } from '@/services/use-services'
import type { AuthUser } from '../api/auth-repository'
import { SessionContext, type SessionState } from './session-context'

function toSessionState(user: AuthUser | null): SessionState {
  return user ? { status: 'authenticated', user } : { status: 'unauthenticated', user: null }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const { auth } = useServices()
  const [session, setSession] = useState<SessionState>({ status: 'loading', user: null })

  useEffect(() => {
    let active = true
    const update = (user: AuthUser | null) => {
      if (active) setSession(toSessionState(user))
    }

    const stopListening = auth.onAuthChange(update)
    auth
      .getCurrentUser()
      .then(update)
      .catch(() => update(null))

    return () => {
      active = false
      stopListening()
    }
  }, [auth])

  return <SessionContext value={session}>{children}</SessionContext>
}
