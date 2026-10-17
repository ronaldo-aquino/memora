import { Navigate, Outlet, useLocation } from 'react-router'
import { PageLoader } from '@/components/page-loader'
import { ROUTES } from '@/config/routes'
import { useSession } from '../session/use-session'

export type RedirectState = { from?: string }

export function ProtectedRoute() {
  const { status } = useSession()
  const location = useLocation()

  if (status === 'loading') return <PageLoader />
  if (status === 'unauthenticated') {
    return <Navigate to={ROUTES.login} replace state={{ from: location.pathname } satisfies RedirectState} />
  }
  return <Outlet />
}
