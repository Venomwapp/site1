import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'

export function useCreateDM(basePath: string) {
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async (targetUserId: string) => {
      const { data, error } = await supabase.rpc('create_dm_channel', {
        target_user_id: targetUserId,
      })

      if (error) throw error
      return data as string
    },
    onSuccess: (channelId) => {
      navigate(`${basePath}?channel=${channelId}`)
    },
    onError: () => {
      toast.error('Erro ao criar conversa')
    },
  })
}
