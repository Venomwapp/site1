import { useCallback, useEffect, useMemo, useState } from 'react'
import { useForm, useFieldArray, Controller, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod/v4'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  X,
  Plus,
  Trash2,
  Link as LinkIcon,
  CheckSquare,
  Sparkles,
  Paperclip,
  UserCircle2,
  CalendarIcon,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import { resolveProjectKanbanBoard } from '@/lib/resolveProjectKanbanBoard'
import { useCreateTask } from '@/hooks/tasks/useCreateTask'
import { useUpdateTask } from '@/hooks/tasks/useUpdateTask'
import type { Task } from '@/hooks/tasks/useBoardTasks'
import type { Tables } from '@/lib/supabase'
import type { SwitchableProjectBoard } from '@/hooks/tasks/useSwitchableProjectBoards'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'

type Sprint = Tables<'sprints'>
type ProjectLabel = Tables<'project_labels'>

const checklistItemSchema = z.object({
  text: z.string(),
  checked: z.boolean(),
  assignee_id: z.string().nullable().optional(),
})

const taskSchema = z.object({
  title: z.string().min(1, 'Título obrigatório'),
  description: z.string().optional(),
  type: z.enum(['task', 'bug', 'feature', 'chore', 'spike']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  sprint_id: z.string().optional(),
  assignee_ids: z.array(z.string()),
  labels: z.array(z.string()),
  start_date: z.string().optional(),
  due_date: z.string().optional(),
  story_points: z.preprocess((v) => {
    if (v === '' || v === undefined || v === null) return undefined
    const n = Number(v)
    return Number.isNaN(n) ? undefined : n
  }, z.number().min(0).optional()),
  estimated_hours: z.preprocess((v) => {
    if (v === '' || v === undefined || v === null) return undefined
    const n = Number(v)
    return Number.isNaN(n) ? undefined : n
  }, z.number().min(0).optional()),
  checklist: z.array(checklistItemSchema),
  links: z.array(
    z.object({
      url: z.string(),
      label: z.string().optional(),
    }),
  ),
})

type TaskFormData = z.infer<typeof taskSchema>

interface TaskModalProps {
  open: boolean
  onClose: () => void
  task?: Task | null
  columnId: string
  projectId: string
  boardId: string
  projectName?: string
  switchableProjects?: SwitchableProjectBoard[]
  sprints?: Sprint[]
  labels?: ProjectLabel[]
  members?: { id: string; full_name: string | null; email: string | null }[]
}

const typeOptions = [
  { value: 'task', label: 'Task' },
  { value: 'bug', label: 'Bug' },
  { value: 'feature', label: 'Feature' },
  { value: 'chore', label: 'Chore' },
  { value: 'spike', label: 'Spike' },
] as const

const priorityOptions = [
  { value: 'low', label: 'Baixa', color: 'bg-blue-500' },
  { value: 'medium', label: 'Média', color: 'bg-amber-400' },
  { value: 'high', label: 'Alta', color: 'bg-orange-500' },
  { value: 'urgent', label: 'Urgente', color: 'bg-red-500' },
] as const

function parseChecklistRaw(raw: unknown): z.infer<typeof checklistItemSchema>[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => {
      if (typeof item !== 'object' || item === null) return null
      const o = item as Record<string, unknown>
      if (typeof o.text !== 'string') return null
      return {
        text: o.text,
        checked: Boolean(o.checked),
        assignee_id:
          typeof o.assignee_id === 'string' ? o.assignee_id : o.assignee_id === null ? null : null,
      }
    })
    .filter((x): x is z.infer<typeof checklistItemSchema> => x !== null)
}

function parseSmartPaste(text: string): Partial<TaskFormData> & { appendChecklist?: z.infer<typeof checklistItemSchema>[] } {
  const lines = text.split(/\r?\n/)
  const checklistItems: z.infer<typeof checklistItemSchema>[] = []
  const descriptionLines: string[] = []
  let priority: TaskFormData['priority'] | undefined
  let estimated_hours: number | undefined
  const labelAdds: string[] = []

  const prioMap: Record<string, TaskFormData['priority']> = {
    baixa: 'low',
    média: 'medium',
    media: 'medium',
    alta: 'high',
    urgente: 'urgent',
    low: 'low',
    medium: 'medium',
    high: 'high',
    urgent: 'urgent',
  }

  for (const line of lines) {
    const trimmed = line.trim()
    const checklistMatch = /^[-*]\s*\[( |x|X)\]\s*(.+)$/.exec(trimmed)
    if (checklistMatch) {
      checklistItems.push({
        text: checklistMatch[2].trim(),
        checked: checklistMatch[1].toLowerCase() === 'x',
        assignee_id: null,
      })
      continue
    }
    const prioMatch = /^(prioridade|priority)\s*:\s*(.+)$/i.exec(trimmed)
    if (prioMatch) {
      const key = prioMatch[2].trim().toLowerCase()
      if (key in prioMap) priority = prioMap[key]
      continue
    }
    const hoursMatch = /^(estimativa|hours|horas)\s*:\s*([\d.,]+)\s*h?/i.exec(trimmed)
    if (hoursMatch) {
      estimated_hours = parseFloat(hoursMatch[2].replace(',', '.'))
      continue
    }
    const labelsMatch = /^(labels|tags)\s*:\s*(.+)$/i.exec(trimmed)
    if (labelsMatch) {
      labelsMatch[2]
        .split(/[,;]/)
        .map((s) => s.trim())
        .filter(Boolean)
        .forEach((l) => labelAdds.push(l))
      continue
    }
    descriptionLines.push(line)
  }

  const description = descriptionLines.join('\n').trim()
  return {
    ...(description ? { description } : {}),
    ...(priority ? { priority } : {}),
    ...(estimated_hours !== undefined && !Number.isNaN(estimated_hours) ? { estimated_hours } : {}),
    ...(labelAdds.length ? { labels: labelAdds } : {}),
    ...(checklistItems.length ? { appendChecklist: checklistItems } : {}),
  }
}

function mockAiSuggest(
  setValue: (name: keyof TaskFormData, value: unknown) => void,
  appendChecklist: (item: z.infer<typeof checklistItemSchema>) => void,
) {
  setValue(
    'description',
    'Objetivo: entregar valor incremental com qualidade.\n\nCritérios de aceite:\n- Comportamento validado em staging\n- Sem regressões críticas\n- Documentação atualizada',
  )
  setValue('priority', 'high')
  setValue('estimated_hours', 6)
  appendChecklist({ text: 'Validar requisitos com o PM', checked: false, assignee_id: null })
  appendChecklist({ text: 'Implementar e abrir PR', checked: false, assignee_id: null })
  appendChecklist({ text: 'QA em homologação', checked: false, assignee_id: null })
  toast.success('Sugestão gerada (demo)')
}

function memberLabel(m: { id: string; full_name: string | null; email: string | null }) {
  return m.full_name ?? m.email ?? m.id.slice(0, 8)
}

function memberInitials(m: { full_name: string | null; email: string | null }) {
  const s = (m.full_name ?? m.email ?? '?').trim()
  return s
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function TaskModal({
  open,
  onClose,
  task,
  columnId,
  projectId,
  boardId,
  projectName,
  switchableProjects,
  sprints = [],
  labels: projectLabels = [],
  members = [],
}: TaskModalProps) {
  const createTask = useCreateTask(boardId)
  const updateTask = useUpdateTask()
  const queryClient = useQueryClient()

  const resolveKanbanForProject = useMutation({
    mutationFn: ({ pid, name }: { pid: string; name: string }) =>
      resolveProjectKanbanBoard(pid, name),
    onError: () => toast.error('Não foi possível carregar o quadro deste projeto.'),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['switchable-project-boards'] })
    },
  })
  const isEditing = !!task && !task.id.startsWith('temp-')
  const isCreate = !isEditing

  const [effectiveProjectId, setEffectiveProjectId] = useState(projectId)
  const [effectiveBoardId, setEffectiveBoardId] = useState(boardId)
  const [effectiveColumnId, setEffectiveColumnId] = useState(columnId)

  const [pendingFiles, setPendingFiles] = useState<{ id: string; file: File }[]>([])
  const [newChecklistDraft, setNewChecklistDraft] = useState('')
  const [newLabelDraft, setNewLabelDraft] = useState('')
  const [linkUrlDraft, setLinkUrlDraft] = useState('')
  const [linkLabelDraft, setLinkLabelDraft] = useState('')
  const [labelsPopoverOpen, setLabelsPopoverOpen] = useState(false)

  const form = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      type: 'task',
      priority: 'medium',
      sprint_id: '',
      assignee_ids: [],
      labels: [],
      start_date: '',
      due_date: '',
      story_points: undefined,
      estimated_hours: undefined,
      checklist: [],
      links: [],
    },
  })

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = form

  const priorityWatch = useWatch({ control, name: 'priority' })
  const checklistWatch = useWatch({ control, name: 'checklist' })

  const {
    fields: checklistFields,
    append: appendChecklist,
    remove: removeChecklistItem,
  } = useFieldArray({ control, name: 'checklist' })

  const {
    fields: linkFields,
    append: appendLink,
    remove: removeLink,
  } = useFieldArray({ control, name: 'links' })

  useEffect(() => {
    if (!open) return
    setEffectiveProjectId(projectId)
    setEffectiveBoardId(boardId)
    setEffectiveColumnId(columnId)
    setPendingFiles([])
  }, [open, projectId, boardId, columnId])

  useEffect(() => {
    if (!open) return
    if (task) {
      reset({
        title: task.title,
        description: task.description ?? '',
        type: (task.type as TaskFormData['type']) ?? 'task',
        priority: (task.priority as TaskFormData['priority']) ?? 'medium',
        sprint_id: task.sprint_id ?? '',
        assignee_ids: task.assignee_ids ?? [],
        labels: task.labels ?? [],
        start_date: task.start_date ?? '',
        due_date: task.due_date ?? '',
        story_points: task.story_points ?? undefined,
        estimated_hours: task.estimated_hours ?? undefined,
        checklist: parseChecklistRaw(task.checklist),
        links: [],
      })
    } else {
      reset({
        title: '',
        description: '',
        type: 'task',
        priority: 'medium',
        sprint_id: '',
        assignee_ids: [],
        labels: [],
        start_date: '',
        due_date: '',
        story_points: undefined,
        estimated_hours: undefined,
        checklist: [],
        links: [],
      })
    }
  }, [open, task, reset])

  const { data: taskComments = [] } = useQuery({
    queryKey: ['task-comments', task?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('task_comments')
        .select('id, content, created_at, user_id')
        .eq('task_id', task!.id)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
    enabled: open && isEditing && !!task?.id,
  })

  const deleteTaskMut = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('tasks').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['board-tasks', boardId] })
      toast.success('Tarefa excluída')
      onClose()
    },
    onError: () => toast.error('Não foi possível excluir'),
  })

  const checklistDone = useMemo(
    () => checklistWatch?.filter((i) => i.checked).length ?? 0,
    [checklistWatch],
  )
  const checklistTotal = checklistWatch?.length ?? 0
  const checklistPct = checklistTotal ? Math.round((checklistDone / checklistTotal) * 100) : 0

  const handleProjectSelect = useCallback(
    (pid: string) => {
      const entry = switchableProjects?.find((p) => p.projectId === pid)
      if (!entry) return
      setEffectiveProjectId(entry.projectId)
      if (entry.boardId && entry.firstColumnId) {
        setEffectiveBoardId(entry.boardId)
        setEffectiveColumnId(entry.firstColumnId)
        return
      }
      resolveKanbanForProject.mutate(
        { pid: entry.projectId, name: entry.name },
        {
          onSuccess: (resolved) => {
            setEffectiveBoardId(resolved.boardId)
            setEffectiveColumnId(resolved.firstColumnId)
          },
        },
      )
    },
    [switchableProjects, resolveKanbanForProject.mutate],
  )

  const handleDescriptionPaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const text = e.clipboardData.getData('text/plain')
      if (!text || text.length < 8) return
      const parsed = parseSmartPaste(text)
      if (!parsed.appendChecklist && !parsed.description && !parsed.priority && !parsed.estimated_hours && !parsed.labels)
        return
      e.preventDefault()
      const currentDesc = watch('description') ?? ''
      if (parsed.description) {
        setValue('description', currentDesc ? `${currentDesc}\n\n${parsed.description}` : parsed.description)
      }
      if (parsed.priority) setValue('priority', parsed.priority)
      if (parsed.estimated_hours !== undefined) setValue('estimated_hours', parsed.estimated_hours)
      if (parsed.labels?.length) {
        const cur = watch('labels') ?? []
        const merged = [...new Set([...cur, ...parsed.labels])]
        setValue('labels', merged)
      }
      if (parsed.appendChecklist?.length) {
        for (const item of parsed.appendChecklist) {
          appendChecklist(item)
        }
      }
      toast.message('Colagem inteligente aplicada')
    },
    [appendChecklist, setValue, watch],
  )

  const addPendingFiles = useCallback((files: FileList | null) => {
    if (!files?.length) return
    const next: { id: string; file: File }[] = []
    for (let i = 0; i < files.length; i++) {
      const f = files[i]
      next.push({ id: crypto.randomUUID(), file: f })
    }
    setPendingFiles((prev) => [...prev, ...next])
  }, [])

  const onSubmit = useCallback(
    async (data: TaskFormData) => {
      const checklistJson = data.checklist
        .filter((c) => c.text.trim())
        .map((c) => ({
          text: c.text.trim(),
          checked: c.checked,
          assignee_id: c.assignee_id ?? null,
        }))

      const payload = {
        title: data.title,
        description: data.description || null,
        type: data.type,
        priority: data.priority,
        sprint_id: data.sprint_id || null,
        assignee_ids: data.assignee_ids.length ? data.assignee_ids : null,
        labels: data.labels.length ? data.labels : null,
        start_date: data.start_date || null,
        due_date: data.due_date || null,
        story_points: data.story_points ?? null,
        estimated_hours: data.estimated_hours ?? null,
        checklist: checklistJson.length ? checklistJson : null,
      }

      if (isEditing && task) {
        await updateTask.mutateAsync({
          id: task.id,
          boardId,
          data: payload,
        })
        const validLinks = data.links.filter((l) => {
          try {
            new URL(l.url.startsWith('http') ? l.url : `https://${l.url}`)
            return true
          } catch {
            return false
          }
        })
        if (validLinks.length) {
          await supabase.from('task_links').insert(
            validLinks.map((l) => ({
              task_id: task.id,
              url: l.url.startsWith('http') ? l.url : `https://${l.url}`,
              label: l.label?.trim() || null,
            })),
          )
        }
        onClose()
        return
      }

      const created = await createTask.mutateAsync({
        ...payload,
        column_id: effectiveColumnId,
        project_id: effectiveProjectId,
        position: 0,
        board_id: effectiveBoardId,
      })

      const validLinks = data.links.filter((l) => {
        try {
          new URL(l.url.startsWith('http') ? l.url : `https://${l.url}`)
          return true
        } catch {
          return false
        }
      })
      if (validLinks.length && created?.id) {
        await supabase.from('task_links').insert(
          validLinks.map((l) => ({
            task_id: created.id,
            url: l.url.startsWith('http') ? l.url : `https://${l.url}`,
            label: l.label?.trim() || null,
          })),
        )
      }

      if (pendingFiles.length) {
        toast.info(`${pendingFiles.length} anexo(s) selecionado(s). Upload para storage será ligado na integração.`)
      }

      onClose()
    },
    [
      isEditing,
      task,
      boardId,
      createTask,
      updateTask,
      onClose,
      effectiveColumnId,
      effectiveProjectId,
      effectiveBoardId,
      pendingFiles.length,
    ],
  )

  const handleComplete = useCallback(async () => {
    if (!task) return
    await updateTask.mutateAsync({
      id: task.id,
      boardId,
      data: { completed_at: new Date().toISOString() },
    })
    onClose()
  }, [task, boardId, updateTask, onClose])

  const priorityMeta = priorityOptions.find((p) => p.value === priorityWatch) ?? priorityOptions[1]

  if (!open) return null

  return (
    <>
      <div className="fixed inset-0 z-50 bg-foreground/15 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-5xl flex-col border-l border-border bg-card shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-3">
          {isCreate ? (
            <>
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <span className={cn('size-2 rounded-full', priorityMeta.color)} aria-hidden />
                    {priorityMeta.label}
                  </button>
                </PopoverTrigger>
                <PopoverContent className="w-48 p-2" align="start">
                  <p className="mb-2 text-xs font-medium text-muted-foreground">Prioridade</p>
                  <div className="flex flex-col gap-1">
                    {priorityOptions.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setValue('priority', p.value)}
                        className={cn(
                          'flex items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted',
                          priorityWatch === p.value && 'bg-primary/10 text-primary',
                        )}
                      >
                        <span className={cn('size-2 rounded-full', p.color)} />
                        {p.label}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
              <div className="flex-1" />
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="Fechar"
              >
                <X className="size-5" />
              </button>
            </>
          ) : (
            <>
              <h2 className="font-heading text-lg font-semibold text-foreground">Editar tarefa</h2>
              <div className="flex-1" />
              <Button type="button" variant="outline" size="sm" onClick={handleComplete}>
                Concluir
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={() => task && deleteTaskMut.mutate(task.id)}
                disabled={deleteTaskMut.isPending}
              >
                Excluir
              </Button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col">
          <div className="flex min-h-0 flex-1 overflow-hidden">
            {/* Coluna principal */}
            <ScrollArea className="min-h-0 flex-1">
              <div className="space-y-6 p-6 pr-4">
                {/* Título */}
                <div>
                  <Label htmlFor="task-title" className="sr-only">
                    Título
                  </Label>
                  <input
                    id="task-title"
                    {...register('title')}
                    className={cn(
                      'w-full border-0 border-b border-transparent bg-transparent pb-2 font-heading text-2xl font-bold tracking-tight text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary',
                      errors.title && 'border-destructive',
                    )}
                    placeholder="Título da tarefa *"
                  />
                  {errors.title && (
                    <p className="mt-1 text-xs text-destructive">{errors.title.message}</p>
                  )}
                </div>

                {/* Descrição */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label>Descrição</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => mockAiSuggest(setValue, appendChecklist)}
                    >
                      <Sparkles className="size-3.5" />
                      Gerar com IA
                    </Button>
                  </div>
                  <Textarea
                    {...register('description')}
                    rows={5}
                    onPaste={handleDescriptionPaste}
                    className="resize-y text-sm"
                    placeholder="Descreva a tarefa. Ao colar texto com checklist, prioridade ou tags, os campos são preenchidos automaticamente."
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Dica: use linhas como <code className="rounded bg-muted px-1">prioridade: alta</code>,{' '}
                    <code className="rounded bg-muted px-1">estimativa: 4</code>,{' '}
                    <code className="rounded bg-muted px-1">tags: front, ux</code> ou itens{' '}
                    <code className="rounded bg-muted px-1">- [ ] Item</code>.
                  </p>
                </div>

                {/* Checklist */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Label>Checklist</Label>
                    {checklistTotal > 0 && (
                      <span className="text-xs text-muted-foreground">
                        {checklistDone}/{checklistTotal} · {checklistPct}%
                      </span>
                    )}
                  </div>
                  {checklistTotal > 0 && (
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${checklistPct}%` }}
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    {checklistFields.map((field, index) => (
                      <div key={field.id} className="flex items-start gap-2 rounded-lg border border-border bg-muted/20 p-2">
                        <Controller
                          control={control}
                          name={`checklist.${index}.checked`}
                          render={({ field: cf }) => (
                            <Checkbox
                              checked={cf.value}
                              onCheckedChange={(v) => cf.onChange(v === true)}
                              className="mt-0.5"
                            />
                          )}
                        />
                        <input
                          {...register(`checklist.${index}.text`)}
                          className="min-w-0 flex-1 border-0 bg-transparent py-0.5 text-sm outline-none focus:ring-0"
                          placeholder="Item do checklist"
                        />
                        <Controller
                          control={control}
                          name={`checklist.${index}.assignee_id`}
                          render={({ field: af }) => (
                            <Popover>
                              <PopoverTrigger asChild>
                                <button
                                  type="button"
                                  className="flex size-8 shrink-0 items-center justify-center rounded-full border border-dashed border-border bg-background text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                                  title="Responsável do item"
                                >
                                  {af.value ? (
                                    <Avatar className="size-8">
                                      <AvatarFallback className="bg-primary/15 text-[10px] text-primary">
                                        {memberInitials(
                                          members.find((m) => m.id === af.value) ?? {
                                            full_name: null,
                                            email: '?',
                                          },
                                        )}
                                    </AvatarFallback>
                                  </Avatar>
                                  ) : (
                                    <UserCircle2 className="size-4" />
                                  )}
                                </button>
                              </PopoverTrigger>
                              <PopoverContent className="w-56 p-2" align="end">
                                <p className="mb-2 text-xs font-medium text-muted-foreground">Responsável</p>
                                <div className="max-h-48 space-y-0.5 overflow-y-auto">
                                  <button
                                    type="button"
                                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs text-muted-foreground hover:bg-muted"
                                    onClick={() => af.onChange(null)}
                                  >
                                    Remover responsável
                                  </button>
                                  {members.map((m) => (
                                    <button
                                      type="button"
                                      key={m.id}
                                      className={cn(
                                        'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs hover:bg-muted',
                                        af.value === m.id && 'bg-primary/10 text-primary',
                                      )}
                                      onClick={() => af.onChange(m.id)}
                                    >
                                      <Avatar className="size-6">
                                        <AvatarFallback className="text-[9px]">
                                          {memberInitials(m)}
                                        </AvatarFallback>
                                      </Avatar>
                                      <span className="truncate">{memberLabel(m)}</span>
                                    </button>
                                  ))}
                                </div>
                              </PopoverContent>
                            </Popover>
                          )}
                        />
                        <button
                          type="button"
                          onClick={() => removeChecklistItem(index)}
                          className="shrink-0 text-muted-foreground hover:text-destructive"
                          aria-label="Remover item"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={newChecklistDraft}
                      onChange={(e) => setNewChecklistDraft(e.target.value)}
                      placeholder="Adicionar item…"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          const t = newChecklistDraft.trim()
                          if (!t) return
                          appendChecklist({ text: t, checked: false, assignee_id: null })
                          setNewChecklistDraft('')
                        }
                      }}
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="secondary"
                      onClick={() => {
                        const t = newChecklistDraft.trim()
                        if (!t) return
                        appendChecklist({ text: t, checked: false, assignee_id: null })
                        setNewChecklistDraft('')
                      }}
                    >
                      <Plus className="size-4" />
                    </Button>
                  </div>
                </div>

                {/* Criar tarefa — destaque em create */}
                {isCreate && (
                  <Button
                    type="submit"
                    disabled={isSubmitting || resolveKanbanForProject.isPending}
                    className="w-full gap-2 sm:max-w-md"
                    size="lg"
                  >
                    {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                    Criar tarefa
                  </Button>
                )}

                {/* Anexos pendentes */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label>Anexos</Label>
                    <label className="cursor-pointer">
                      <span className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
                        <Paperclip className="size-3.5" />
                        Adicionar
                      </span>
                      <input
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          addPendingFiles(e.target.files)
                          e.target.value = ''
                        }}
                      />
                    </label>
                  </div>
                  {pendingFiles.length > 0 && (
                    <ul className="space-y-1.5 rounded-lg border border-border bg-muted/30 p-2">
                      {pendingFiles.map((pf) => (
                        <li
                          key={pf.id}
                          className="flex items-center justify-between gap-2 text-xs text-foreground"
                        >
                          <span className="min-w-0 truncate">{pf.file.name}</span>
                          <span className="shrink-0 text-muted-foreground">
                            {(pf.file.size / 1024).toFixed(1)} KB
                          </span>
                          <button
                            type="button"
                            className="shrink-0 text-muted-foreground hover:text-destructive"
                            onClick={() => setPendingFiles((prev) => prev.filter((x) => x.id !== pf.id))}
                          >
                            <X className="size-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Links pendentes */}
                <div className="space-y-2">
                  <Label>Links</Label>
                  <div className="flex flex-wrap gap-2">
                    <Input
                      className="min-w-[140px] flex-1"
                      placeholder="URL"
                      value={linkUrlDraft}
                      onChange={(e) => setLinkUrlDraft(e.target.value)}
                    />
                    <Input
                      className="min-w-[120px] flex-1"
                      placeholder="Nome (opcional)"
                      value={linkLabelDraft}
                      onChange={(e) => setLinkLabelDraft(e.target.value)}
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="secondary"
                      onClick={() => {
                        const u = linkUrlDraft.trim()
                        if (!u) return
                        appendLink({ url: u, label: linkLabelDraft.trim() || undefined })
                        setLinkUrlDraft('')
                        setLinkLabelDraft('')
                      }}
                    >
                      <Plus className="size-4" />
                    </Button>
                  </div>
                  {linkFields.length > 0 && (
                    <ul className="space-y-1.5">
                      {linkFields.map((lf, index) => (
                        <li
                          key={lf.id}
                          className="flex items-center gap-2 rounded-md border border-border bg-muted/20 px-2 py-1.5 text-sm"
                        >
                          <LinkIcon className="size-3.5 shrink-0 text-muted-foreground" />
                          <span className="min-w-0 flex-1 truncate">
                            {watch(`links.${index}.label`) || watch(`links.${index}.url`)}
                          </span>
                          <button
                            type="button"
                            className="text-muted-foreground hover:text-destructive"
                            onClick={() => removeLink(index)}
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Comentários — só edição */}
                {isEditing && (
                  <div className="space-y-2 border-t border-border pt-6">
                    <Label>Comentários</Label>
                    <div className="rounded-lg border border-border bg-muted/20 p-3 text-sm text-muted-foreground">
                      {taskComments.length === 0
                        ? 'Nenhum comentário ainda.'
                        : taskComments.map((c) => (
                            <div key={c.id} className="border-b border-border py-2 last:border-0">
                              {c.content}
                            </div>
                          ))}
                    </div>
                  </div>
                )}

                {!isCreate && (
                  <div className="flex justify-end gap-2 pb-4">
                    <Button type="button" variant="outline" onClick={onClose}>
                      Cancelar
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Salvando…' : 'Salvar'}
                    </Button>
                  </div>
                )}
              </div>
            </ScrollArea>

            {/* Coluna lateral — propriedades */}
            <aside className="flex w-[min(100%,320px)] shrink-0 flex-col border-l border-border bg-muted/20">
              <div className="space-y-5 p-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Projeto</Label>
                  {switchableProjects && switchableProjects.length > 1 ? (
                    <div className="relative mt-1.5">
                      <Select
                        value={effectiveProjectId}
                        onValueChange={handleProjectSelect}
                        disabled={resolveKanbanForProject.isPending}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Projeto" />
                        </SelectTrigger>
                        <SelectContent>
                          {switchableProjects.map((p) => (
                            <SelectItem key={p.projectId} value={p.projectId}>
                              {p.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {resolveKanbanForProject.isPending ? (
                        <Loader2 className="pointer-events-none absolute right-9 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
                      ) : null}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-sm font-medium text-foreground">{projectName ?? '—'}</p>
                  )}
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Prioridade</Label>
                  <Select
                    value={priorityWatch}
                    onValueChange={(v) => setValue('priority', v as TaskFormData['priority'])}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {priorityOptions.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Tipo</Label>
                  <Select
                    value={watch('type')}
                    onValueChange={(v) => setValue('type', v as TaskFormData['type'])}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {typeOptions.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Responsáveis</Label>
                  <div className="mt-2 max-h-40 space-y-1 overflow-y-auto rounded-lg border border-border bg-card p-2">
                    {members.length === 0 ? (
                      <p className="text-xs text-muted-foreground">Nenhum membro no projeto</p>
                    ) : (
                      members.map((m) => (
                        <Controller
                          key={m.id}
                          control={control}
                          name="assignee_ids"
                          render={({ field }) => {
                            const checked = field.value.includes(m.id)
                            return (
                              <label className="flex cursor-pointer items-center gap-2 rounded-md px-1 py-1 hover:bg-muted/50">
                                <Checkbox
                                  checked={checked}
                                  onCheckedChange={(v) => {
                                    if (v === true) field.onChange([...field.value, m.id])
                                    else field.onChange(field.value.filter((id: string) => id !== m.id))
                                  }}
                                />
                                <Avatar className="size-7">
                                  <AvatarFallback className="text-[10px]">{memberInitials(m)}</AvatarFallback>
                                </Avatar>
                                <span className="truncate text-sm">{memberLabel(m)}</span>
                              </label>
                            )
                          }}
                        />
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-xs text-muted-foreground">Data limite</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        className={cn(
                          'mt-1.5 w-full justify-start text-left font-normal',
                          !watch('due_date') && 'text-muted-foreground',
                        )}
                      >
                        <CalendarIcon className="mr-2 size-4" />
                        {watch('due_date')
                          ? format(new Date(watch('due_date') + 'T12:00:00'), 'PPP', { locale: ptBR })
                          : 'Selecionar data'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={
                          watch('due_date')
                            ? new Date(watch('due_date') + 'T12:00:00')
                            : undefined
                        }
                        onSelect={(d) =>
                          setValue('due_date', d ? format(d, 'yyyy-MM-dd') : '', { shouldValidate: true })
                        }
                        locale={ptBR}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label htmlFor="est-hours" className="text-xs text-muted-foreground">
                    Estimativa (horas)
                  </Label>
                  <Input
                    id="est-hours"
                    type="number"
                    min={0}
                    step={0.5}
                    className="mt-1.5"
                    {...register('estimated_hours')}
                  />
                </div>

                {sprints.length > 0 && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Sprint</Label>
                    <Select
                      value={watch('sprint_id') || '__none__'}
                      onValueChange={(v) => setValue('sprint_id', v === '__none__' ? '' : v)}
                    >
                      <SelectTrigger className="mt-1.5">
                        <SelectValue placeholder="Sem sprint" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="__none__">Sem sprint</SelectItem>
                        {sprints.map((s) => (
                          <SelectItem key={s.id} value={s.id}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-muted-foreground">Labels</Label>
                    <Popover open={labelsPopoverOpen} onOpenChange={setLabelsPopoverOpen}>
                      <PopoverTrigger asChild>
                        <Button type="button" variant="ghost" size="sm" className="h-7 text-xs">
                          Adicionar label
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-64 p-3" align="end">
                        <p className="mb-2 text-xs font-medium text-muted-foreground">Labels do projeto</p>
                        <div className="mb-3 flex flex-wrap gap-1">
                          {projectLabels.map((l) => (
                            <Controller
                              key={l.id}
                              control={control}
                              name="labels"
                              render={({ field }) => {
                                const on = field.value.includes(l.name)
                                return (
                                  <Badge
                                    variant={on ? 'default' : 'outline'}
                                    className="cursor-pointer"
                                    onClick={() => {
                                      field.onChange(
                                        on
                                          ? field.value.filter((x) => x !== l.name)
                                          : [...field.value, l.name],
                                      )
                                    }}
                                  >
                                    {l.name}
                                  </Badge>
                                )
                              }}
                            />
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <Input
                            placeholder="Nova label"
                            value={newLabelDraft}
                            onChange={(e) => setNewLabelDraft(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                const name = newLabelDraft.trim()
                                if (!name) return
                                const cur = watch('labels') ?? []
                                if (!cur.includes(name)) setValue('labels', [...cur, name])
                                setNewLabelDraft('')
                              }
                            }}
                          />
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              const name = newLabelDraft.trim()
                              if (!name) return
                              const cur = watch('labels') ?? []
                              if (!cur.includes(name)) setValue('labels', [...cur, name])
                              setNewLabelDraft('')
                            }}
                          >
                            OK
                          </Button>
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <Controller
                    control={control}
                    name="labels"
                    render={({ field }) => (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {field.value.map((name) => (
                          <Badge
                            key={name}
                            variant="secondary"
                            className="gap-1 pr-1"
                          >
                            {name}
                            <button
                              type="button"
                              className="rounded p-0.5 hover:bg-background/80"
                              onClick={() => field.onChange(field.value.filter((x) => x !== name))}
                            >
                              <X className="size-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}
                  />
                </div>

                {isEditing && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Atividade recente</Label>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Histórico de mudanças em breve.
                    </p>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </form>
      </div>
    </>
  )
}
