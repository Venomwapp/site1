import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import { useRealtimeQuery } from '@/hooks/realtime/useRealtimeQuery'
import type { Tables } from '@/lib/supabase'

type DeliverableComment = Tables<'deliverable_comments'>

export interface Deliverable extends Tables<'project_deliverables'> {
  comments: DeliverableComment[]
}

function usePartnerProjectId() {
  const { session } = useSession()
  const userId = session?.user.id

  return useQuery({
    queryKey: ['partner-project-id', userId],
    queryFn: async (): Promise<string | null> => {
      const { data: partner } = await supabase
        .from('partners')
        .select('id')
        .eq('user_id', userId!)
        .single()

      if (!partner) return null

      const { data: project } = await supabase
        .from('projects')
        .select('id')
        .eq('partner_id', partner.id)
        .limit(1)
        .single()

      return project?.id ?? null
    },
    enabled: !!userId,
  })
}

export function usePartnerDeliverables() {
  const { data: projectId } = usePartnerProjectId()

  return useRealtimeQuery<Deliverable>(
    ['partner-deliverables', projectId],
    async () => {
      if (!projectId) return []

      const { data, error } = await supabase
        .from('project_deliverables')
        .select('*, comments:deliverable_comments(*)')
        .eq('project_id', projectId)
        .eq('partner_visible', true)
        .order('order_index', { ascending: true })

      if (error) throw error
      return (data ?? []) as Deliverable[]
    },
    {
      table: 'project_deliverables',
      filter: projectId ? `project_id=eq.${projectId}` : '',
      channel: `partner-deliverables:${projectId ?? 'none'}`,
    },
  )
}

export { usePartnerProjectId }
