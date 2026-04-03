import { supabase } from '@/lib/supabase'
import { useRealtimeQuery } from '@/hooks/realtime/useRealtimeQuery'
import type { Tables } from '@/lib/supabase'

export type Task = Tables<'tasks'>

export function useBoardTasks(boardId: string | undefined) {
  return useRealtimeQuery<Task>(
    ['board-tasks', boardId],
    async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('board_id', boardId!)
        .order('position', { ascending: true })

      if (error) throw error
      return data
    },
    {
      table: 'tasks',
      filter: `board_id=eq.${boardId}`,
      channel: `board-tasks:${boardId}`,
    },
  )
}
