import { useMemo } from 'react'
import { Calendar, CheckSquare, Bug, Lightbulb, Wrench, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { isPast, format } from 'date-fns'
import type { Task } from '@/hooks/tasks/useBoardTasks'

const priorityColors: Record<string, string> = {
  urgent: 'border-l-red-500',
  high: 'border-l-orange-400',
  medium: 'border-l-yellow-400',
  low: 'border-l-blue-400',
}

const typeIcons: Record<string, typeof Bug> = {
  task: CheckSquare,
  bug: Bug,
  feature: Lightbulb,
  chore: Wrench,
  spike: Zap,
}

interface TaskCardProps {
  task: Task
  compact?: boolean
  onClick?: () => void
}

export function TaskCard({ task, compact = false, onClick }: TaskCardProps) {
  const TypeIcon = typeIcons[task.type ?? 'task'] ?? CheckSquare
  const borderClass = priorityColors[task.priority ?? 'medium'] ?? 'border-l-border'
  const isOverdue = task.due_date ? isPast(new Date(task.due_date)) && !task.completed_at : false
  const isOptimistic = task.id.startsWith('temp-')

  const assigneeInitials = useMemo(() => {
    if (!task.assignee_ids?.length) return []
    return task.assignee_ids.slice(0, 3).map((id) => id.slice(0, 2).toUpperCase())
  }, [task.assignee_ids])

  if (compact) {
    return (
      <button
        onClick={onClick}
        className={cn(
          'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-muted',
          isOptimistic && 'opacity-60',
        )}
      >
        <TypeIcon className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate text-foreground">{task.title}</span>
        {task.priority && (
          <span className={cn('ml-auto size-2 shrink-0 rounded-full', priorityColors[task.priority]?.replace('border-l-', 'bg-'))} />
        )}
      </button>
    )
  }

  return (
    <button
      onClick={onClick}
      className={cn(
        'group w-full rounded-lg border border-border bg-card p-3 text-left transition-all hover:border-primary/30 hover:shadow-sm',
        'border-l-2',
        borderClass,
        isOptimistic && 'animate-pulse opacity-60',
      )}
    >
      {/* Type + Title */}
      <div className="flex items-start gap-2">
        <TypeIcon className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
        <span className="text-sm font-medium leading-tight text-foreground">
          {task.title}
        </span>
      </div>

      {/* Labels */}
      {task.labels && task.labels.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {task.labels.map((label) => (
            <span
              key={label}
              className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary"
            >
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Footer row */}
      <div className="mt-2.5 flex items-center gap-2">
        {/* Due date */}
        {task.due_date && (
          <span className={cn(
            'flex items-center gap-1 text-[11px]',
            isOverdue ? 'text-red-400' : 'text-muted-foreground',
          )}>
            <Calendar className="size-3" />
            {format(new Date(task.due_date), 'dd/MM')}
          </span>
        )}

        {/* Story points */}
        {task.story_points != null && (
          <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            {task.story_points}pt
          </span>
        )}

        {/* Assignee avatars */}
        {assigneeInitials.length > 0 && (
          <div className="ml-auto flex -space-x-1.5">
            {assigneeInitials.map((init, i) => (
              <div
                key={i}
                className="flex size-5 items-center justify-center rounded-full bg-primary/20 text-[9px] font-bold text-primary ring-1 ring-card"
              >
                {init}
              </div>
            ))}
            {(task.assignee_ids?.length ?? 0) > 3 && (
              <div className="flex size-5 items-center justify-center rounded-full bg-muted text-[9px] text-muted-foreground ring-1 ring-card">
                +{(task.assignee_ids?.length ?? 0) - 3}
              </div>
            )}
          </div>
        )}
      </div>
    </button>
  )
}
