import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

export type WorkspaceProfile = {
  id: string
  full_name: string | null
  email: string | null
}

/**
 * Perfis de todos os membros ativos do workspace (para filtros do Kanban).
 */
export function useWorkspaceProfiles() {
  return useQuery({
    queryKey: ['workspace-profiles-kanban'],
    queryFn: async (): Promise<WorkspaceProfile[]> => {
      const { data: wm, error } = await supabase
        .from('workspace_members')
        .select('user_id, status')
      if (error) throw error

      const activeIds = (wm ?? [])
        .filter((m) => m.status === 'active' || m.status == null || m.status === '')
        .map((m) => m.user_id)

      const uniqueIds = [...new Set(activeIds)]
      if (!uniqueIds.length) return []

      const { data: profiles, error: pErr } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', uniqueIds)
      if (pErr) throw pErr

      return (profiles ?? []).sort((a, b) =>
        (a.full_name ?? a.email ?? '').localeCompare(b.full_name ?? b.email ?? '', 'pt-BR'),
      )
    },
  })
}
