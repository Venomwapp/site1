import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '@/hooks/auth/useSession'
import { useCurrentMember } from '@/hooks/auth/useCurrentMember'
import { LoadingScreen } from '@/components/shared/LoadingScreen'

type PortalType = 'admin' | 'member' | 'partner'

const portalRoutes: Record<string, string> = {
  admin: '/admin/dashboard',
  member: '/app/dashboard',
  partner: '/partner/dashboard',
}

interface PortalGuardProps {
  type: PortalType
}

export function PortalGuard({ type }: PortalGuardProps) {
  const { session, isLoading: sessionLoading } = useSession()
  const { data: member, isLoading: memberLoading } = useCurrentMember()

  if (sessionLoading) return <LoadingScreen />

  if (!session) return <Navigate to="/auth" replace />

  if (memberLoading) return <LoadingScreen />

  if (member && member.portal_type !== type) {
    const correctRoute = portalRoutes[member.portal_type]
    return <Navigate to={correctRoute ?? '/auth'} replace />
  }

  return <Outlet />
}
