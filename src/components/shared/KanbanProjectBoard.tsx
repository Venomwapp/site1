import { useEffect, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { resolveProjectKanbanBoard } from '@/lib/resolveProjectKanbanBoard'
import { useSession } from '@/hooks/auth/useSession'
import { useBoard, useBoardColumns } from '@/hooks/tasks/useBoard'
import { useBoardTasks } from '@/hooks/tasks/useBoardTasks'
import { useKanbanBoardDefaults } from '@/hooks/tasks/useKanbanBoardDefaults'
import { useSwitchableProjectBoards } from '@/hooks/tasks/useSwitchableProjectBoards'
import { useWorkspaceProfiles } from '@/hooks/tasks/useWorkspaceProfiles'
import { KanbanBoard } from '@/components/shared/KanbanBoard'
import { LoadingScreen } from '@/components/shared/LoadingScreen'
import { Button } from '@/components/ui/button'
import type { Tables } from '@/lib/supabase'

type Sprint = Tables<'sprints'>
type ProjectLabel = Tables<'project_labels'>

interface KanbanProjectBoardProps {
  projectId: string
  /** Troca de projeto sem sair do Kanban (URLs /admin/kanban/:id ou /app/kanban/:id) */
  onProjectChange?: (projectId: string) => void
}

export function KanbanProjectBoard({ projectId, onProjectChange }: KanbanProjectBoardProps) {
  const queryClient = useQueryClient()
  const { session } = useSession()
  const { data: workspaceProfiles = [] } = useWorkspaceProfiles()
  const { data: board, isLoading: boardLoading } = useBoard(projectId)
  const {
    data: columns = [],
    isFetched: columnsFetched,
  } = useBoardColumns(board?.id)
  const {
    data: tasks = [],
    isFetched: tasksFetched,
  } = useBoardTasks(board?.id)

  useKanbanBoardDefaults(board?.id, projectId, columns, tasks, columnsFetched, tasksFetched)

  const { data: switchableProjects = [] } = useSwitchableProjectBoards()

  const { data: projectRow } = useQuery({
    queryKey: ['project-name', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('name')
        .eq('id', projectId)
        .single()
      if (error) throw error
      return data
    },
    enabled: !!projectId,
  })

  const ensureBoardStarted = useRef<string | null>(null)
  useEffect(() => {
    ensureBoardStarted.current = null
  }, [projectId])

  const ensureBoard = useMutation({
    mutationFn: () => resolveProjectKanbanBoard(projectId, projectRow?.name ?? null),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['board', projectId] })
      void queryClient.invalidateQueries({ queryKey: ['switchable-project-boards'] })
    },
    onError: () => {
      ensureBoardStarted.current = null
    },
  })

  const { mutate: runEnsureBoard, isPending: ensureBoardPending } = ensureBoard

  useEffect(() => {
    if (!projectId || boardLoading) return
    if (board) return
    if (ensureBoardPending) return
    if (ensureBoardStarted.current === projectId) return
    ensureBoardStarted.current = projectId
    runEnsureBoard()
  }, [projectId, boardLoading, board, ensureBoardPending, runEnsureBoard])

  const { data: sprints = [] } = useQuery({
    queryKey: ['sprints', projectId],
    queryFn: async (): Promise<Sprint[]> => {
      const { data, error } = await supabase
        .from('sprints')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
    enabled: !!projectId,
  })

  const { data: labels = [] } = useQuery({
    queryKey: ['project-labels', projectId],
    queryFn: async (): Promise<ProjectLabel[]> => {
      const { data, error } = await supabase
        .from('project_labels')
        .select('*')
        .eq('project_id', projectId)
      if (error) throw error
      return data
    },
    enabled: !!projectId,
  })

  const { data: members = [] } = useQuery({
    queryKey: ['project-members-profiles', projectId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('project_members')
        .select('user_id')
        .eq('project_id', projectId)
      if (error) throw error

      const userIds = data.map((m) => m.user_id)
      if (!userIds.length) return []

      const { data: profiles, error: pErr } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds)
      if (pErr) throw pErr
      return profiles
    },
    enabled: !!projectId,
  })

  if (boardLoading || (!board && ensureBoardPending)) {
    return <LoadingScreen />
  }

  if (!board) {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-muted/20 px-6 text-center">
        <p className="text-muted-foreground">
          {ensureBoard.isError
            ? 'Não foi possível preparar o quadro deste projeto. Verifique permissões (insert em boards e board_columns) ou tente de novo.'
            : 'Preparando quadro…'}
        </p>
        {ensureBoard.isError ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              ensureBoardStarted.current = projectId
              runEnsureBoard()
            }}
          >
            Tentar novamente
          </Button>
        ) : null}
      </div>
    )
  }

  return (
    <KanbanBoard
      boardId={board.id}
      projectId={projectId}
      projectName={projectRow?.name}
      switchableProjects={switchableProjects}
      selectedProjectId={projectId}
      onProjectChange={onProjectChange}
      columns={columns}
      tasks={tasks}
      sprints={sprints}
      labels={labels}
      members={members}
      workspaceMembers={workspaceProfiles}
      currentUserId={session?.user?.id ?? null}
    />
  )
}
