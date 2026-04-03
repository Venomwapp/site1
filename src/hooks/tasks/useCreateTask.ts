import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { Task } from '@/hooks/tasks/useBoardTasks'
import type { Database } from '@/types/database.types'

type TaskInsert = Database['public']['Tables']['tasks']['Insert']

export function useCreateTask(boardId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: TaskInsert) => {
      const effectiveBoardId = input.board_id ?? boardId
      const { data, error } = await supabase
        .from('tasks')
        .insert({ ...input, board_id: effectiveBoardId })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onMutate: async (input) => {
      const effectiveBoardId = input.board_id ?? boardId
      const queryKey = ['board-tasks', effectiveBoardId]
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<Task[]>(queryKey)

      const optimistic: Task = {
        id: `temp-${crypto.randomUUID()}`,
        board_id: effectiveBoardId,
        column_id: input.column_id,
        project_id: input.project_id,
        title: input.title,
        description: input.description ?? null,
        type: input.type ?? null,
        priority: input.priority ?? null,
        position: input.position ?? 0,
        assignee_ids: input.assignee_ids ?? null,
        labels: input.labels ?? null,
        due_date: input.due_date ?? null,
        start_date: input.start_date ?? null,
        sprint_id: input.sprint_id ?? null,
        story_points: input.story_points ?? null,
        estimated_hours: input.estimated_hours ?? null,
        checklist: input.checklist ?? null,
        reporter_id: input.reporter_id ?? null,
        ai_generated_description: null,
        completed_at: null,
        created_at: new Date().toISOString(),
        updated_at: null,
      }

      queryClient.setQueryData<Task[]>(queryKey, (old) =>
        old ? [...old, optimistic] : [optimistic],
      )

      return { previous, queryKey }
    },
    onError: (_err, _input, context) => {
      if (context?.previous && context.queryKey) {
        queryClient.setQueryData(context.queryKey, context.previous)
      }
      toast.error('Erro ao criar tarefa')
    },
    onSettled: (_data, _err, input) => {
      const effectiveBoardId = input.board_id ?? boardId
      queryClient.invalidateQueries({ queryKey: ['board-tasks', effectiveBoardId] })
    },
  })
}
