import { useNavigate } from 'react-router'
import { ROUTES } from '@/config/routes'
import { safeTrack } from '@/lib/analytics/safe-track'
import { useServices } from '@/services/use-services'

export function useSignOut() {
  const { auth, analytics } = useServices()
  const navigate = useNavigate()

  return async () => {
    await auth.signOut()
    safeTrack(() => analytics.reset())
    navigate(ROUTES.login, { replace: true })
  }
}
