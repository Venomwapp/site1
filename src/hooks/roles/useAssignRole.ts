import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'

interface AssignRoleInput {
  memberId: string
  roleId: string
}

export function useAssignRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ memberId, roleId }: AssignRoleInput) => {
      const { error } = await supabase
        .from('workspace_members')
        .update({ role_id: roleId })
        .eq('id', memberId)

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Função atribuída com sucesso')
      queryClient.invalidateQueries({ queryKey: ['team-members'] })
      queryClient.invalidateQueries({ queryKey: ['role-user-counts'] })
    },
    onError: () => {
      toast.error('Erro ao atribuir função')
    },
  })
}
