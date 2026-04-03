import { supabase } from '@/lib/supabase'
import { defaultKanbanColumnRows } from '@/lib/kanbanDefaultColumns'

export type ResolvedProjectKanban = {
  boardId: string
  firstColumnId: string
}

/**
 * Garante um board por projeto e pelo menos uma coluna (cria colunas padrão se o board estiver vazio).
 * Idempotente — seguro chamar várias vezes (corrida entre abas: insert pode falhar e refazemos o select).
 */
export async function resolveProjectKanbanBoard(
  projectId: string,
  projectName?: string | null,
): Promise<ResolvedProjectKanban> {
  let { data: board, error: eBoard } = await supabase
    .from('boards')
    .select('id')
    .eq('project_id', projectId)
    .maybeSingle()

  if (eBoard) throw eBoard

  if (!board) {
    const label = projectName?.trim() || 'Quadro de tarefas'
    const { data: inserted, error: insErr } = await supabase
      .from('boards')
      .insert({ project_id: projectId, name: label })
      .select('id')
      .single()

    if (insErr) {
      const { data: afterRace, error: againErr } = await supabase
        .from('boards')
        .select('id')
        .eq('project_id', projectId)
        .maybeSingle()
      if (againErr) throw againErr
      if (!afterRace) throw insErr
      board = afterRace
    } else {
      board = inserted
    }
  }

  const boardId = board.id

  const { data: cols, error: eCols } = await supabase
    .from('board_columns')
    .select('id, position')
    .eq('board_id', boardId)
    .order('position', { ascending: true })

  if (eCols) throw eCols

  if (!cols?.length) {
    const { error: eInsCols } = await supabase
      .from('board_columns')
      .insert(defaultKanbanColumnRows(boardId))
    if (eInsCols) throw eInsCols

    const { data: cols2, error: eReload } = await supabase
      .from('board_columns')
      .select('id, position')
      .eq('board_id', boardId)
      .order('position', { ascending: true })
    if (eReload) throw eReload
    const first = cols2?.[0]
    if (!first) throw new Error('Colunas do Kanban não foram criadas')
    return { boardId, firstColumnId: first.id }
  }

  return { boardId, firstColumnId: cols[0].id }
}
