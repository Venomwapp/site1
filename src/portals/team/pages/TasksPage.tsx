import { useState } from 'react'
import { format, addDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  ListTodo,
  Code2,
  Paintbrush,
  TestTube,
  FileText,
  Bug,
  Calendar,
  Settings,
  LayoutDashboard,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { MOCK_USERS } from '@/lib/mock-data'

const now = new Date()

type Priority = 'urgent' | 'high' | 'medium' | 'low'
type TaskStatus = 'in_progress' | 'done' | 'todo' | 'overdue'
type TaskType = 'dev' | 'design' | 'test' | 'docs' | 'bug' | 'config' | 'feature'

const PRIORITY_CONFIG: Record<Priority, { label: string; className: string }> = {
  urgent: { label: 'Urgente', className: 'bg-red-500/15 text-red-400' },
  high: { label: 'Alta', className: 'bg-orange-500/15 text-orange-400' },
  medium: { label: 'Média', className: 'bg-yellow-500/15 text-yellow-400' },
  low: { label: 'Baixa', className: 'bg-blue-500/15 text-blue-400' },
}

const TYPE_ICONS: Record<TaskType, React.ElementType> = {
  dev: Code2,
  design: Paintbrush,
  test: TestTube,
  docs: FileText,
  bug: Bug,
  config: Settings,
  feature: LayoutDashboard,
}

const TYPE_COLORS: Record<TaskType, string> = {
  dev: 'text-blue-400 bg-blue-500/10',
  design: 'text-purple-400 bg-purple-500/10',
  test: 'text-emerald-400 bg-emerald-500/10',
  docs: 'text-amber-400 bg-amber-500/10',
  bug: 'text-red-400 bg-red-500/10',
  config: 'text-gray-400 bg-gray-500/10',
  feature: 'text-cyan-400 bg-cyan-500/10',
}

interface MockTask {
  id: string
  title: string
  project: string
  type: TaskType
  priority: Priority
  status: TaskStatus
  due: string
  assigneeId: string
}

const MOCK_TASKS: MockTask[] = [
  { id: '1', title: 'Implementar autenticação OAuth', project: 'Redesign Portal TechNova', type: 'dev', priority: 'urgent', status: 'in_progress', due: format(addDays(now, 1), 'yyyy-MM-dd'), assigneeId: '00000000-0000-0000-0000-000000000001' },
  { id: '2', title: 'Design da tela de onboarding', project: 'App Mobile Vertigo', type: 'design', priority: 'high', status: 'in_progress', due: format(addDays(now, 3), 'yyyy-MM-dd'), assigneeId: '00000000-0000-0000-0000-000000000002' },
  { id: '3', title: 'Corrigir bug no carrinho', project: 'E-commerce Bloom', type: 'bug', priority: 'urgent', status: 'overdue', due: format(addDays(now, -2), 'yyyy-MM-dd'), assigneeId: '00000000-0000-0000-0000-000000000003' },
  { id: '4', title: 'Testes E2E do dashboard', project: 'Dashboard Analytics Flow', type: 'test', priority: 'medium', status: 'todo', due: format(addDays(now, 5), 'yyyy-MM-dd'), assigneeId: '00000000-0000-0000-0000-000000000004' },
  { id: '5', title: 'Documentação da API REST', project: 'API CoreBridge v2', type: 'docs', priority: 'low', status: 'done', due: format(addDays(now, -1), 'yyyy-MM-dd'), assigneeId: '00000000-0000-0000-0000-000000000005' },
  { id: '6', title: 'Refatorar módulo de pagamento', project: 'E-commerce Bloom', type: 'dev', priority: 'high', status: 'in_progress', due: format(addDays(now, 4), 'yyyy-MM-dd'), assigneeId: '00000000-0000-0000-0000-000000000001' },
  { id: '7', title: 'Configurar CI/CD pipeline', project: 'API CoreBridge v2', type: 'config', priority: 'medium', status: 'done', due: format(addDays(now, -3), 'yyyy-MM-dd'), assigneeId: '00000000-0000-0000-0000-000000000006' },
  { id: '8', title: 'Criar componente de gráficos', project: 'Dashboard Analytics Flow', type: 'feature', priority: 'medium', status: 'todo', due: format(addDays(now, 7), 'yyyy-MM-dd'), assigneeId: '00000000-0000-0000-0000-000000000003' },
  { id: '9', title: 'Layout responsivo do portal', project: 'Redesign Portal TechNova', type: 'design', priority: 'high', status: 'overdue', due: format(addDays(now, -1), 'yyyy-MM-dd'), assigneeId: '00000000-0000-0000-0000-000000000002' },
  { id: '10', title: 'Integração com gateway PIX', project: 'E-commerce Bloom', type: 'dev', priority: 'urgent', status: 'todo', due: format(addDays(now, 2), 'yyyy-MM-dd'), assigneeId: '00000000-0000-0000-0000-000000000005' },
]

type TabValue = 'all' | 'in_progress' | 'done' | 'overdue'

const TAB_FILTERS: Record<TabValue, (t: MockTask) => boolean> = {
  all: () => true,
  in_progress: (t) => t.status === 'in_progress',
  done: (t) => t.status === 'done',
  overdue: (t) => t.status === 'overdue',
}

function getUserInitials(userId: string): string {
  const user = MOCK_USERS.find((u) => u.id === userId)
  if (!user) return 'U'
  return user.full_name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

/* ─── Task Row ─── */

function TaskRow({ task }: { task: MockTask }) {
  const Icon = TYPE_ICONS[task.type]
  const typeColor = TYPE_COLORS[task.type]
  const priorityCfg = PRIORITY_CONFIG[task.priority]
  const isOverdue = task.status === 'overdue'

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 transition-all hover:border-primary/20 hover:shadow-sm">
      <div className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${typeColor}`}>
        <Icon className="size-4" />
      </div>

      <div className="min-w-0 flex-1">
        <p className={`truncate text-sm font-medium ${task.status === 'done' ? 'text-muted-foreground line-through' : ''}`}>
          {task.title}
        </p>
        <p className="truncate text-[11px] text-muted-foreground">{task.project}</p>
      </div>

      <Badge className={`hidden shrink-0 border-0 text-[10px] sm:inline-flex ${priorityCfg.className}`}>
        {priorityCfg.label}
      </Badge>

      <span
        className={`hidden items-center gap-1 text-[11px] md:flex ${
          isOverdue ? 'text-red-400' : 'text-muted-foreground'
        }`}
      >
        <Calendar className="size-3" />
        {format(new Date(task.due), 'dd MMM', { locale: ptBR })}
      </span>

      <Avatar className="hidden size-7 shrink-0 lg:flex">
        <AvatarFallback className="bg-primary/15 text-[10px] font-semibold text-primary">
          {getUserInitials(task.assigneeId)}
        </AvatarFallback>
      </Avatar>
    </div>
  )
}

/* ─── Page ─── */

export function TeamTasksPage() {
  const [tab, setTab] = useState<TabValue>('all')
  const filtered = MOCK_TASKS.filter(TAB_FILTERS[tab])

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Minhas Tarefas</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {MOCK_TASKS.length} tarefas no total
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ListTodo className="size-5 text-muted-foreground" />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={(v) => setTab(v as TabValue)}>
        <TabsList>
          <TabsTrigger value="all">Todas</TabsTrigger>
          <TabsTrigger value="in_progress">Em andamento</TabsTrigger>
          <TabsTrigger value="done">Concluídas</TabsTrigger>
          <TabsTrigger value="overdue">Atrasadas</TabsTrigger>
        </TabsList>

        <TabsContent value={tab}>
          {filtered.length === 0 ? (
            <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-border">
              <p className="text-sm text-muted-foreground">Nenhuma tarefa encontrada.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {filtered.map((task) => (
                <TaskRow key={task.id} task={task} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
