import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
  type DragOverEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Filter, Plus, Search, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useMoveTask } from '@/hooks/tasks/useMoveTask'
import { useBoardPresence } from '@/hooks/tasks/useBoardPresence'
import { TaskCard } from '@/components/shared/TaskCard'
import { TaskModal } from '@/components/shared/TaskModal'
import type { Task } from '@/hooks/tasks/useBoardTasks'
import type { BoardColumn } from '@/hooks/tasks/useBoard'
import type { SwitchableProjectBoard } from '@/hooks/tasks/useSwitchableProjectBoards'
import type { Tables } from '@/lib/supabase'

type Sprint = Tables<'sprints'>
type ProjectLabel = Tables<'project_labels'>

// ─── Filters ──────────────────────────────────────

interface BoardFilters {
  assignee: string
  onlyMine: boolean
  search: string
  hideDone: boolean
  priority: string
  type: string
  sprint: string
  label: string
}

function emptyBoardFilters(): BoardFilters {
  return {
    assignee: '',
    onlyMine: false,
    search: '',
    hideDone: false,
    priority: '',
    type: '',
    sprint: '',
    label: '',
  }
}

function applyFilters(
  tasks: Task[],
  filters: BoardFilters,
  doneColumnIds: Set<string>,
  currentUserId: string | undefined,
): Task[] {
  const q = filters.search.trim().toLowerCase()
  return tasks.filter((t) => {
    if (filters.hideDone && doneColumnIds.has(t.column_id)) return false

    if (filters.onlyMine && currentUserId) {
      if (!t.assignee_ids?.includes(currentUserId)) return false
    } else if (filters.assignee && !t.assignee_ids?.includes(filters.assignee)) {
      return false
    }

    if (filters.priority && t.priority !== filters.priority) return false
    if (filters.type && t.type !== filters.type) return false
    if (filters.sprint && t.sprint_id !== filters.sprint) return false
    if (filters.label && !t.labels?.includes(filters.label)) return false

    if (q) {
      const title = (t.title ?? '').toLowerCase()
      const desc = (t.description ?? '').toLowerCase()
      if (!title.includes(q) && !desc.includes(q)) return false
    }
    return true
  })
}

// ─── Sortable Card ────────────────────────────────

function SortableCard({
  task,
  onEdit,
}: {
  task: Task
  onEdit: (task: Task) => void
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id, data: { task } })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(isDragging && 'opacity-30')}
      {...attributes}
      {...listeners}
    >
      <TaskCard task={task} onClick={() => onEdit(task)} />
    </div>
  )
}

// ─── Column ───────────────────────────────────────

function KanbanColumn({
  column,
  tasks,
  onAddTask,
  onEditTask,
}: {
  column: BoardColumn
  tasks: Task[]
  onAddTask: (columnId: string) => void
  onEditTask: (task: Task) => void
}) {
  const isOverWip = column.wip_limit != null && tasks.length > column.wip_limit
  const taskIds = useMemo(() => tasks.map((t) => t.id), [tasks])

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl border border-border bg-card/60">
      {/* Column header */}
      <div className={cn(
        'flex items-center gap-2 rounded-t-xl border-b px-3 py-2.5',
        isOverWip ? 'border-red-500/30 bg-red-500/5' : 'border-border',
      )}>
        {column.color && (
          <div className="size-2.5 rounded-full" style={{ background: column.color }} />
        )}
        <span className="text-sm font-semibold text-foreground">{column.name}</span>
        <span className={cn(
          'ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
          isOverWip ? 'bg-red-500/20 text-red-400' : 'bg-muted text-muted-foreground',
        )}>
          {tasks.length}
          {column.wip_limit != null && `/${column.wip_limit}`}
        </span>
        <button
          onClick={() => onAddTask(column.id)}
          className="ml-auto rounded p-0.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <Plus className="size-4" />
        </button>
      </div>

      {/* Cards */}
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy} id={column.id}>
        <div className="flex min-h-[120px] flex-1 flex-col gap-2 overflow-y-auto p-2">
          {tasks.map((task) => (
            <SortableCard key={task.id} task={task} onEdit={onEditTask} />
          ))}
        </div>
      </SortableContext>
      <button
        type="button"
        onClick={() => onAddTask(column.id)}
        className="flex w-full items-center justify-center gap-2 rounded-b-xl border-t border-border bg-muted/30 px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Plus className="size-4" />
        Adicionar tarefa
      </button>
    </div>
  )
}

// ─── Main Board ───────────────────────────────────

type MemberOption = { id: string; full_name: string | null; email: string | null }

interface KanbanBoardProps {
  boardId: string
  projectId: string
  projectName?: string
  switchableProjects?: SwitchableProjectBoard[]
  /** Projeto atual (para seletor na barra de filtros) */
  selectedProjectId?: string
  onProjectChange?: (projectId: string) => void
  columns: BoardColumn[]
  tasks: Task[]
  sprints?: Sprint[]
  labels?: ProjectLabel[]
  members?: MemberOption[]
  /** Membros do workspace — usados no filtro de responsável (prioridade sobre `members`) */
  workspaceMembers?: MemberOption[]
  currentUserId?: string | null
}

export function KanbanBoard({
  boardId,
  projectId,
  projectName,
  switchableProjects,
  selectedProjectId,
  onProjectChange,
  columns,
  tasks,
  sprints = [],
  labels = [],
  members = [],
  workspaceMembers = [],
  currentUserId = null,
}: KanbanBoardProps) {
  const moveTask = useMoveTask()
  const presenceUsers = useBoardPresence(boardId)

  const [filters, setFilters] = useState<BoardFilters>(emptyBoardFilters)

  useEffect(() => {
    setFilters(emptyBoardFilters())
  }, [projectId])
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const sortedColumns = useMemo(
    () => [...columns].sort((a, b) => a.position - b.position),
    [columns],
  )

  const [targetColumnId, setTargetColumnId] = useState('')

  useEffect(() => {
    if (targetColumnId || !sortedColumns[0]?.id) return
    setTargetColumnId(sortedColumns[0].id)
  }, [sortedColumns, targetColumnId])

  const doneColumnIds = useMemo(
    () => new Set(sortedColumns.filter((c) => c.is_done_column).map((c) => c.id)),
    [sortedColumns],
  )

  const assigneeFilterList: MemberOption[] =
    workspaceMembers.length > 0 ? workspaceMembers : members

  const filteredTasks = useMemo(
    () =>
      applyFilters(tasks, filters, doneColumnIds, currentUserId ?? undefined),
    [tasks, filters, doneColumnIds, currentUserId],
  )

  const tasksByColumn = useMemo(() => {
    const map = new Map<string, Task[]>()
    for (const col of sortedColumns) {
      map.set(col.id, [])
    }
    for (const task of filteredTasks) {
      const arr = map.get(task.column_id)
      if (arr) arr.push(task)
    }
    for (const arr of map.values()) {
      arr.sort((a, b) => a.position - b.position)
    }
    return map
  }, [sortedColumns, filteredTasks])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  )

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const task = event.active.data.current?.task as Task | undefined
    setActiveTask(task ?? null)
  }, [])

  const handleDragOver = useCallback(
    (event: DragOverEvent) => {
      const { active, over } = event
      if (!over || !active.data.current?.task) return

      const activeTaskData = active.data.current.task as Task
      const overId = over.id as string

      const overColumn = sortedColumns.find((c) => c.id === overId)
      const overTask = tasks.find((t) => t.id === overId)

      const targetColId = overColumn?.id ?? overTask?.column_id
      if (!targetColId || targetColId === activeTaskData.column_id) return

      // Optimistic move during drag for visual feedback is handled by DND Kit
    },
    [sortedColumns, tasks],
  )

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveTask(null)
      const { active, over } = event
      if (!over) return

      const draggedTask = active.data.current?.task as Task | undefined
      if (!draggedTask) return

      const overId = over.id as string
      const overColumn = sortedColumns.find((c) => c.id === overId)
      const overTask = tasks.find((t) => t.id === overId)

      const targetColId = overColumn?.id ?? overTask?.column_id ?? draggedTask.column_id
      const columnTasks = tasksByColumn.get(targetColId) ?? []

      let newPosition: number
      if (overColumn) {
        newPosition = columnTasks.length
      } else if (overTask) {
        const overIndex = columnTasks.findIndex((t) => t.id === overTask.id)
        newPosition = overIndex >= 0 ? overIndex : columnTasks.length
      } else {
        newPosition = columnTasks.length
      }

      if (draggedTask.column_id === targetColId && draggedTask.position === newPosition) return

      moveTask.mutate({
        taskId: draggedTask.id,
        boardId,
        columnId: targetColId,
        position: newPosition,
      })
    },
    [sortedColumns, tasks, tasksByColumn, boardId, moveTask],
  )

  const handleAddTask = useCallback((columnId: string) => {
    setEditingTask(null)
    setTargetColumnId(columnId)
    setModalOpen(true)
  }, [])

  const handleEditTask = useCallback((task: Task) => {
    setEditingTask(task)
    setTargetColumnId(task.column_id)
    setModalOpen(true)
  }, [])

  const updateFilter = useCallback(<K extends keyof BoardFilters>(key: K, value: BoardFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }, [])

  const hasActiveFilters = useMemo(() => {
    const f = filters
    return Boolean(
      f.assignee ||
        f.onlyMine ||
        f.search.trim() ||
        f.hideDone ||
        f.priority ||
        f.type ||
        f.sprint ||
        f.label,
    )
  }, [filters])

  const showProjectFilter =
    Boolean(switchableProjects?.length && selectedProjectId && onProjectChange)

  return (
    <div className="flex h-full flex-col">
      {/* Barra de filtros — Kanban independente */}
      <div className="shrink-0 border-b border-border bg-muted/20 px-4 py-3">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Filter className="size-4" />
            <span className="text-xs font-semibold uppercase tracking-wide">Filtros</span>
          </div>
          {presenceUsers.length > 0 && (
            <div className="ml-auto flex -space-x-1.5 sm:ml-0">
              {presenceUsers.slice(0, 5).map((u) => (
                <div
                  key={u.userId}
                  title={u.email}
                  className="flex size-7 items-center justify-center rounded-full bg-primary/15 text-[10px] font-bold text-primary ring-2 ring-background"
                >
                  {u.email.slice(0, 2).toUpperCase()}
                </div>
              ))}
              {presenceUsers.length > 5 && (
                <div className="flex size-7 items-center justify-center rounded-full bg-muted text-[10px] text-muted-foreground ring-2 ring-background">
                  +{presenceUsers.length - 5}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-end gap-2">
            {showProjectFilter && (
              <div className="flex min-w-[200px] flex-1 flex-col gap-1">
                <Label className="text-[11px] text-muted-foreground">Projeto</Label>
                <Select
                  value={selectedProjectId}
                  onValueChange={(id) => onProjectChange?.(id)}
                >
                  <SelectTrigger className="h-9 bg-card">
                    <SelectValue placeholder="Projeto" />
                  </SelectTrigger>
                  <SelectContent>
                    {switchableProjects!.map((p) => (
                      <SelectItem key={p.projectId} value={p.projectId}>
                        {p.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
              <Label className="mb-1 block text-[11px] text-muted-foreground">Buscar</Label>
              <Search className="pointer-events-none absolute left-2.5 top-[30px] z-10 size-3.5 text-muted-foreground" />
              <Input
                value={filters.search}
                onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
                placeholder="Título ou descrição…"
                className="h-9 bg-card pl-8"
              />
            </div>

            <div className="flex flex-col gap-1">
              <Label className="text-[11px] text-muted-foreground">Responsável</Label>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={filters.onlyMine ? 'default' : 'outline'}
                  className="h-9 gap-1.5"
                  disabled={!currentUserId}
                  title={!currentUserId ? 'Faça login para filtrar' : undefined}
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      onlyMine: !prev.onlyMine,
                      assignee: !prev.onlyMine ? '' : prev.assignee,
                    }))
                  }
                >
                  <User className="size-3.5" />
                  Minhas tarefas
                </Button>
                <Select
                  value={filters.assignee || '__all__'}
                  onValueChange={(v) =>
                    setFilters((prev) => ({
                      ...prev,
                      assignee: v === '__all__' ? '' : v,
                      onlyMine: false,
                    }))
                  }
                  disabled={filters.onlyMine || assigneeFilterList.length === 0}
                >
                  <SelectTrigger className="h-9 w-[min(100vw-4rem,220px)] bg-card">
                    <SelectValue placeholder="Equipe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__all__">Todos os membros</SelectItem>
                    {assigneeFilterList.map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.full_name ?? m.email ?? m.id.slice(0, 8)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5">
              <Switch
                id="kanban-hide-done"
                checked={filters.hideDone}
                onCheckedChange={(v) => setFilters((prev) => ({ ...prev, hideDone: v }))}
              />
              <Label htmlFor="kanban-hide-done" className="cursor-pointer text-xs font-normal">
                Ocultar concluídas
              </Label>
            </div>

            {hasActiveFilters && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-9 text-primary"
                onClick={() => setFilters(emptyBoardFilters())}
              >
                Limpar filtros
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-border/60 pt-2">
            <Select
              value={filters.priority || '__all__'}
              onValueChange={(v) => updateFilter('priority', v === '__all__' ? '' : v)}
            >
              <SelectTrigger className="h-8 w-[130px] bg-card text-xs">
                <SelectValue placeholder="Prioridade" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Prioridade</SelectItem>
                <SelectItem value="urgent">Urgente</SelectItem>
                <SelectItem value="high">Alta</SelectItem>
                <SelectItem value="medium">Média</SelectItem>
                <SelectItem value="low">Baixa</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.type || '__all__'}
              onValueChange={(v) => updateFilter('type', v === '__all__' ? '' : v)}
            >
              <SelectTrigger className="h-8 w-[120px] bg-card text-xs">
                <SelectValue placeholder="Tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__all__">Tipo</SelectItem>
                <SelectItem value="task">Task</SelectItem>
                <SelectItem value="bug">Bug</SelectItem>
                <SelectItem value="feature">Feature</SelectItem>
                <SelectItem value="chore">Chore</SelectItem>
                <SelectItem value="spike">Spike</SelectItem>
              </SelectContent>
            </Select>

            {sprints.length > 0 && (
              <Select
                value={filters.sprint || '__all__'}
                onValueChange={(v) => updateFilter('sprint', v === '__all__' ? '' : v)}
              >
                <SelectTrigger className="h-8 w-[140px] bg-card text-xs">
                  <SelectValue placeholder="Sprint" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Sprint</SelectItem>
                  {sprints.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {labels.length > 0 && (
              <Select
                value={filters.label || '__all__'}
                onValueChange={(v) => updateFilter('label', v === '__all__' ? '' : v)}
              >
                <SelectTrigger className="h-8 w-[140px] bg-card text-xs">
                  <SelectValue placeholder="Label" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__all__">Label</SelectItem>
                  {labels.map((l) => (
                    <SelectItem key={l.id} value={l.name}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <span className="ml-auto text-xs text-muted-foreground">
              {filteredTasks.length} de {tasks.length} tarefa(s)
            </span>
          </div>
        </div>
      </div>

      {/* Board */}
      <div className="flex flex-1 gap-4 overflow-x-auto p-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          {sortedColumns.map((col) => (
            <KanbanColumn
              key={col.id}
              column={col}
              tasks={tasksByColumn.get(col.id) ?? []}
              onAddTask={handleAddTask}
              onEditTask={handleEditTask}
            />
          ))}

          <DragOverlay>
            {activeTask && (
              <div className="w-72 rotate-2 opacity-90">
                <TaskCard task={activeTask} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      </div>

      <TaskModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        task={editingTask}
        columnId={targetColumnId}
        projectId={projectId}
        boardId={boardId}
        projectName={projectName}
        switchableProjects={switchableProjects}
        sprints={sprints}
        labels={labels}
        members={members}
      />
    </div>
  )
}
