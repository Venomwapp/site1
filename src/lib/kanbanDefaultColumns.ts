import type { Database } from '@/types/database.types'

type BoardColumnInsert = Database['public']['Tables']['board_columns']['Insert']

/** Colunas padrão do pipeline Kanban (mesmo conjunto em todo o app). */
export function defaultKanbanColumnRows(boardId: string): BoardColumnInsert[] {
  return [
    {
      board_id: boardId,
      name: 'A fazer',
      position: 0,
      color: '#94a3b8',
      is_done_column: false,
      wip_limit: null,
    },
    {
      board_id: boardId,
      name: 'Em progresso',
      position: 1,
      color: '#c8e64c',
      is_done_column: false,
      wip_limit: null,
    },
    {
      board_id: boardId,
      name: 'Em revisão',
      position: 2,
      color: '#f59e0b',
      is_done_column: false,
      wip_limit: null,
    },
    {
      board_id: boardId,
      name: 'Concluído',
      position: 3,
      color: '#22c55e',
      is_done_column: true,
      wip_limit: null,
    },
  ]
}
