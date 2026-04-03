import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from '@/hooks/auth/useSession'
import { useCurrentMember } from '@/hooks/auth/useCurrentMember'

const portalRoutes: Record<string, string> = {
  admin: '/admin/dashboard',
  member: '/app/dashboard',
  partner: '/partner/dashboard',
}

export function AuthRedirect() {
  const { session, isLoading: sessionLoading } = useSession()
  const { data: member, isLoading: memberLoading } = useCurrentMember()
  const navigate = useNavigate()

  useEffect(() => {
    if (sessionLoading || memberLoading) return

    if (!session) {
      navigate('/auth', { replace: true })
      return
    }

    if (member) {
      const route = portalRoutes[member.portal_type]
      navigate(route ?? '/auth', { replace: true })
    }
  }, [session, sessionLoading, member, memberLoading, navigate])

  return (
    <div className="flex h-screen w-screen items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>
  )
}
