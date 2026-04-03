import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'

export function useApproveDeliverable() {
  const queryClient = useQueryClient()
  const { session } = useSession()

  return useMutation({
    mutationFn: async (deliverableId: string) => {
      const userId = session?.user.id
      if (!userId) throw new Error('Não autenticado')
      const now = new Date().toISOString()

      const { error: updateError } = await supabase
        .from('project_deliverables')
        .update({
          status: 'approved',
          approved_by: userId,
          approved_at: now,
        })
        .eq('id', deliverableId)

      if (updateError) throw updateError

      const { error: commentError } = await supabase
        .from('deliverable_comments')
        .insert({
          deliverable_id: deliverableId,
          user_id: userId,
          content: 'Entrega aprovada pelo parceiro.',
          type: 'approval',
        })

      if (commentError) throw commentError
    },
    onSuccess: () => {
      toast.success('Entrega aprovada com sucesso!')
      queryClient.invalidateQueries({ queryKey: ['partner-deliverables'] })
    },
    onError: () => {
      toast.error('Erro ao aprovar entrega')
    },
  })
}
