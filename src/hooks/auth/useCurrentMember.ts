import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import type { Tables } from '@/lib/supabase'

type CustomRole = Tables<'custom_roles'>

export interface WorkspaceMember extends Tables<'workspace_members'> {
  role: CustomRole | null
}

export function useCurrentMember() {
  const { session } = useSession()
  const userId = session?.user.id

  return useQuery({
    queryKey: ['workspace_member', userId],
    queryFn: async (): Promise<WorkspaceMember> => {
      const { data, error } = await supabase
        .from('workspace_members')
        .select('*, role:custom_roles(*)')
        .eq('user_id', userId!)
        .single()

      if (error) throw error
      return data as WorkspaceMember
    },
    enabled: !!userId,
  })
}
