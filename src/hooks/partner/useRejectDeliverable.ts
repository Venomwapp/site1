import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'

interface RejectInput {
  deliverableId: string
  reason: string
}

export function useRejectDeliverable() {
  const queryClient = useQueryClient()
  const { session } = useSession()

  return useMutation({
    mutationFn: async ({ deliverableId, reason }: RejectInput) => {
      const userId = session?.user.id
      if (!userId) throw new Error('Não autenticado')

      const { error: updateError } = await supabase
        .from('project_deliverables')
        .update({
          status: 'rejected',
          rejection_reason: reason,
          feedback_at: new Date().toISOString(),
          partner_feedback: reason,
        })
        .eq('id', deliverableId)

      if (updateError) throw updateError

      const { error: commentError } = await supabase
        .from('deliverable_comments')
        .insert({
          deliverable_id: deliverableId,
          user_id: userId,
          content: reason,
          type: 'rejection',
        })

      if (commentError) throw commentError
    },
    onSuccess: () => {
      toast.success('Revisão solicitada com sucesso')
      queryClient.invalidateQueries({ queryKey: ['partner-deliverables'] })
    },
    onError: () => {
      toast.error('Erro ao solicitar revisão')
    },
  })
}
