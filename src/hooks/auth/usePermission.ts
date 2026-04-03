import { useMemo } from 'react'
import { useCurrentMember } from '@/hooks/auth/useCurrentMember'
import type { Json } from '@/types/database.types'

interface PermissionsSchema {
  modules?: Record<string, boolean>
  actions?: Record<string, boolean>
}

function parsePermissions(raw: Json): PermissionsSchema {
  if (typeof raw === 'object' && raw !== null && !Array.isArray(raw)) {
    return raw as unknown as PermissionsSchema
  }
  return {}
}

export function usePermission(module: string): boolean {
  const { data: member } = useCurrentMember()

  return useMemo(() => {
    if (!member?.role?.permissions) return false
    const perms = parsePermissions(member.role.permissions)
    return perms.modules?.[module] === true
  }, [member, module])
}

export function useAction(action: string): boolean {
  const { data: member } = useCurrentMember()

  return useMemo(() => {
    if (!member?.role?.permissions) return false
    const perms = parsePermissions(member.role.permissions)
    return perms.actions?.[action] === true
  }, [member, action])
}
