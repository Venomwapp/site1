import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

export type SwitchableProjectBoard = {
  projectId: string
  name: string
  /** Null até o board ser criado ao abrir o Kanban (ou via resolve). */
  boardId: string | null
  firstColumnId: string | null
}

export function useSwitchableProjectBoards() {
  return useQuery({
    queryKey: ['switchable-project-boards'],
    queryFn: async (): Promise<SwitchableProjectBoard[]> => {
      const { data: projects, error: e1 } = await supabase
        .from('projects')
        .select('id, name')
        .order('name')
      if (e1) throw e1
      if (!projects?.length) return []

      const { data: boards, error: e2 } = await supabase.from('boards').select('id, project_id')
      if (e2) throw e2

      const { data: cols, error: e3 } = await supabase
        .from('board_columns')
        .select('id, board_id, position')
      if (e3) throw e3

      const byBoard = new Map<string, { id: string; board_id: string; position: number }[]>()
      for (const c of cols ?? []) {
        const arr = byBoard.get(c.board_id) ?? []
        arr.push(c)
        byBoard.set(c.board_id, arr)
      }

      const result: SwitchableProjectBoard[] = []
      for (const p of projects) {
        const b = boards?.find((x) => x.project_id === p.id)
        if (!b) {
          result.push({
            projectId: p.id,
            name: p.name,
            boardId: null,
            firstColumnId: null,
          })
          continue
        }
        const boardCols = (byBoard.get(b.id) ?? []).sort((a, b) => a.position - b.position)
        const first = boardCols[0]
        result.push({
          projectId: p.id,
          name: p.name,
          boardId: b.id,
          firstColumnId: first?.id ?? null,
        })
      }
      return result
    },
  })
}
