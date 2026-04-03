import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { Task } from '@/hooks/tasks/useBoardTasks'

interface MoveInput {
  taskId: string
  boardId: string
  columnId: string
  position: number
}

export function useMoveTask() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ taskId, columnId, position }: MoveInput) => {
      const { error } = await supabase
        .from('tasks')
        .update({ column_id: columnId, position })
        .eq('id', taskId)

      if (error) throw error
    },
    onMutate: async ({ taskId, boardId, columnId, position }) => {
      const queryKey = ['board-tasks', boardId]
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<Task[]>(queryKey)

      queryClient.setQueryData<Task[]>(queryKey, (old) =>
        old?.map((t) =>
          t.id === taskId ? { ...t, column_id: columnId, position } : t,
        ),
      )

      return { previous, queryKey }
    },
    onError: (_err, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(context.queryKey, context.previous)
      }
      toast.error('Erro ao mover tarefa')
    },
  })
}
