import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Task } from '@/hooks/tasks/useBoardTasks'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/types/database.types'

type TaskUpdate = Database['public']['Tables']['tasks']['Update']

interface UpdateInput {
  id: string
  boardId: string
  data: TaskUpdate
}

export function useUpdateTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, data }: UpdateInput) => {
      const { data: result, error } = await supabase
        .from('tasks')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return result
    },
    onMutate: async ({ id, boardId, data }) => {
      const queryKey = ['board-tasks', boardId]
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<Task[]>(queryKey)

      queryClient.setQueryData<Task[]>(queryKey, (old) =>
        old?.map((t) => (t.id === id ? { ...t, ...data } as Task : t)),
      )

      return { previous, queryKey }
    },
    onError: (_err, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(context.queryKey, context.previous)
      }
      toast.error('Erro ao atualizar tarefa')
    },
  })
}
