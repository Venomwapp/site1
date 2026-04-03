import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useRealtimeQuery } from '@/hooks/realtime/useRealtimeQuery'
import type { Tables } from '@/lib/supabase'

export type Board = Tables<'boards'>
export type BoardColumn = Tables<'board_columns'>

export function useBoard(projectId: string | undefined) {
  return useQuery({
    queryKey: ['board', projectId],
    queryFn: async (): Promise<Board | null> => {
      const { data, error } = await supabase
        .from('boards')
        .select('*')
        .eq('project_id', projectId!)
        .maybeSingle()

      if (error) throw error
      return data
    },
    enabled: !!projectId,
  })
}

export function useBoardColumns(boardId: string | undefined) {
  return useRealtimeQuery<BoardColumn>(
    ['board-columns', boardId],
    async () => {
      const { data, error } = await supabase
        .from('board_columns')
        .select('*')
        .eq('board_id', boardId!)
        .order('position', { ascending: true })

      if (error) throw error
      return data
    },
    {
      table: 'board_columns',
      filter: `board_id=eq.${boardId}`,
      channel: `board-columns:${boardId}`,
    },
  )
}
