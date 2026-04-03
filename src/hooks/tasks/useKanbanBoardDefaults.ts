import { useEffect, useRef } from 'react'
import { addDays, subDays } from 'date-fns'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { defaultKanbanColumnRows } from '@/lib/kanbanDefaultColumns'
import type { BoardColumn } from '@/hooks/tasks/useBoard'
import type { Task } from '@/hooks/tasks/useBoardTasks'
import type { Database } from '@/types/database.types'

type TaskInsert = Database['public']['Tables']['tasks']['Insert']

/** v2: conjunto maior de cartões + metadados (labels, prazo, pontos) para o Kanban parecer “real”. */
const DEMO_SEED_KEY = 'venomw_kanban_demo_seeded_v2'

type DemoBlueprint = Omit<
  TaskInsert,
  'board_id' | 'project_id' | 'column_id' | 'position' | 'id'
> & {
  /** 0 = 1ª coluna (A fazer) … 3 = Concluído */
  columnIndex: 0 | 1 | 2 | 3
}

function isoDue(daysFromNow: number): string {
  return addDays(new Date(), daysFromNow).toISOString()
}

function isoCompleted(daysAgo: number): string {
  return subDays(new Date(), daysAgo).toISOString()
}

/**
 * Tarefas fictícias distribuídas nas 4 colunas — títulos e metadados variados para layout cheio e alinhado.
 */
const DEMO_TASK_BLUEPRINTS: DemoBlueprint[] = [
  // A fazer
  {
    columnIndex: 0,
    title: 'Mapear integrações com ERP do cliente',
    description: 'Levantar endpoints, autenticação e limites de rate.',
    priority: 'high',
    type: 'spike',
    completed_at: null,
    labels: ['descoberta'],
    story_points: 5,
    due_date: isoDue(4),
  },
  {
    columnIndex: 0,
    title: 'Wireframes — dashboard analytics',
    priority: 'medium',
    type: 'task',
    completed_at: null,
    labels: ['design', 'ux'],
    story_points: 3,
    due_date: isoDue(9),
  },
  {
    columnIndex: 0,
    title: 'Política de retenção de dados (LGPD)',
    priority: 'urgent',
    type: 'task',
    completed_at: null,
    labels: ['compliance'],
    story_points: 8,
    due_date: isoDue(2),
  },
  {
    columnIndex: 0,
    title: 'Definir contrato de eventos do webhook',
    priority: 'medium',
    type: 'feature',
    completed_at: null,
    story_points: 2,
  },
  {
    columnIndex: 0,
    title: 'Bug: export CSV trunca acentos',
    priority: 'high',
    type: 'bug',
    completed_at: null,
    labels: ['bug'],
    due_date: isoDue(1),
  },
  // Em progresso
  {
    columnIndex: 1,
    title: 'OAuth2 + refresh token no app',
    description: 'Provider Google; armazenar tokens cifrados.',
    priority: 'high',
    type: 'feature',
    completed_at: null,
    labels: ['backend', 'auth'],
    story_points: 13,
    due_date: isoDue(5),
  },
  {
    columnIndex: 1,
    title: 'Tabela de dados com ordenação e filtros',
    priority: 'medium',
    type: 'task',
    completed_at: null,
    story_points: 5,
    due_date: isoDue(6),
  },
  {
    columnIndex: 1,
    title: 'Fila de jobs (BullMQ) para relatórios',
    priority: 'medium',
    type: 'chore',
    completed_at: null,
    labels: ['infra'],
    story_points: 8,
  },
  {
    columnIndex: 1,
    title: 'Storybook dos componentes do design system',
    priority: 'low',
    type: 'chore',
    completed_at: null,
    story_points: 3,
  },
  {
    columnIndex: 1,
    title: 'API paginada de projetos (cursor)',
    priority: 'high',
    type: 'feature',
    completed_at: null,
    story_points: 5,
    due_date: isoDue(3),
  },
  // Em revisão
  {
    columnIndex: 2,
    title: 'Revisão UX — fluxo de onboarding',
    priority: 'high',
    type: 'task',
    completed_at: null,
    labels: ['ux', 'review'],
    story_points: 2,
    due_date: isoDue(0),
  },
  {
    columnIndex: 2,
    title: 'PR: módulo de notificações in-app',
    priority: 'medium',
    type: 'feature',
    completed_at: null,
    story_points: 5,
  },
  {
    columnIndex: 2,
    title: 'QA regressivo — sprint 12 (checklist)',
    priority: 'medium',
    type: 'task',
    completed_at: null,
    labels: ['qa'],
    due_date: isoDue(1),
  },
  {
    columnIndex: 2,
    title: 'Ajustes de copy e i18n (pt-BR)',
    priority: 'low',
    type: 'task',
    completed_at: null,
    story_points: 2,
  },
  // Concluído
  {
    columnIndex: 3,
    title: 'Setup monorepo + Turborepo',
    priority: 'low',
    type: 'chore',
    completed_at: isoCompleted(14),
    labels: ['infra'],
    story_points: 3,
  },
  {
    columnIndex: 3,
    title: 'Pipeline CI (lint, test, build)',
    priority: 'medium',
    type: 'chore',
    completed_at: isoCompleted(10),
    story_points: 5,
  },
  {
    columnIndex: 3,
    title: 'MVP do portal do parceiro entregue',
    priority: 'high',
    type: 'feature',
    completed_at: isoCompleted(7),
    labels: ['release'],
    story_points: 21,
  },
  {
    columnIndex: 3,
    title: 'Documentação OpenAPI v1 publicada',
    priority: 'medium',
    type: 'task',
    completed_at: isoCompleted(5),
    story_points: 3,
  },
  {
    columnIndex: 3,
    title: 'Sincronização inicial Supabase Realtime',
    priority: 'high',
    type: 'feature',
    completed_at: isoCompleted(3),
    labels: ['realtime'],
    story_points: 8,
  },
]

function demoTasksPayload(
  boardId: string,
  projectId: string,
  columnsSorted: BoardColumn[],
): TaskInsert[] {
  const cols = columnsSorted
  const byIndex = [cols[0].id, cols[1].id, cols[2].id, cols[3].id]

  const positionByCol = [0, 0, 0, 0] as [number, number, number, number]

  return DEMO_TASK_BLUEPRINTS.map((blueprint) => {
    const { columnIndex, ...rest } = blueprint
    const colId = byIndex[columnIndex]
    const pos = positionByCol[columnIndex]
    positionByCol[columnIndex] += 1

    return {
      ...rest,
      board_id: boardId,
      project_id: projectId,
      column_id: colId,
      position: pos,
    }
  })
}

/**
 * Garante 4 colunas (pipeline padrão) quando o board está vazio e insere tarefas demo uma vez por board (localStorage).
 */
export function useKanbanBoardDefaults(
  boardId: string | undefined,
  projectId: string | undefined,
  columns: BoardColumn[],
  tasks: Task[],
  columnsFetched: boolean,
  tasksFetched: boolean,
) {
  const queryClient = useQueryClient()
  const columnsRef = useRef(columns)
  columnsRef.current = columns

  const insertDefaultColumns = useMutation({
    mutationFn: async (bid: string) => {
      const rows = defaultKanbanColumnRows(bid)
      const { error } = await supabase.from('board_columns').insert(rows)
      if (error) throw error
    },
    onSuccess: () => {
      if (boardId) {
        void queryClient.invalidateQueries({ queryKey: ['board-columns', boardId] })
      }
    },
    onError: () => {
      toast.error('Não foi possível criar as colunas do Kanban. Verifique permissões no Supabase.')
    },
  })

  useEffect(() => {
    if (!boardId || !projectId || !columnsFetched) return
    if (columns.length > 0) return
    if (insertDefaultColumns.isPending) return
    insertDefaultColumns.mutate(boardId)
  }, [boardId, projectId, columnsFetched, columns.length, insertDefaultColumns])

  const insertDemoTasks = useMutation({
    mutationFn: async (args: { boardId: string; projectId: string; cols: BoardColumn[] }) => {
      const sorted = [...args.cols].sort((a, b) => a.position - b.position)
      if (sorted.length !== 4) return
      const payload = demoTasksPayload(args.boardId, args.projectId, sorted)
      const { error } = await supabase.from('tasks').insert(payload)
      if (error) throw error
      try {
        localStorage.setItem(`${DEMO_SEED_KEY}_${args.boardId}`, '1')
      } catch {
        /* ignore */
      }
    },
    onSuccess: () => {
      if (boardId) {
        void queryClient.invalidateQueries({ queryKey: ['board-tasks', boardId] })
      }
    },
    onError: () => {
      toast.error('Não foi possível criar as tarefas de exemplo.')
    },
  })

  const demoAttemptedForBoard = useRef<string | null>(null)

  useEffect(() => {
    demoAttemptedForBoard.current = null
  }, [boardId])

  useEffect(() => {
    if (!boardId || !projectId || !columnsFetched || !tasksFetched) return
    const cols = columnsRef.current
    if (cols.length !== 4 || tasks.length > 0) return
    if (insertDemoTasks.isPending) return
    if (demoAttemptedForBoard.current === boardId) return
    try {
      if (localStorage.getItem(`${DEMO_SEED_KEY}_${boardId}`)) return
    } catch {
      return
    }
    demoAttemptedForBoard.current = boardId
    insertDemoTasks.mutate({ boardId, projectId, cols })
  }, [boardId, projectId, columnsFetched, tasksFetched, columns.length, tasks.length, insertDemoTasks])
}
