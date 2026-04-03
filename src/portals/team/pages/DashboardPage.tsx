import { Link } from 'react-router-dom'
import { format, addDays, isPast } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  ClipboardList,
  Clock,
  CalendarClock,
  FolderKanban,
  ArrowRight,
  Calendar,
  ListTodo,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { MOCK_PROJECTS, MOCK_USERS } from '@/lib/mock-data'

const now = new Date()

const MOCK_MY_PROJECTS = MOCK_PROJECTS.slice(0, 4).map((p, i) => ({
  ...p,
  role: ['Desenvolvedor', 'Designer', 'Tech Lead', 'QA'][i],
}))

type TaskStatus = 'done' | 'in_progress' | 'todo' | 'overdue' | 'review'

const STATUS_CONFIG: Record<TaskStatus, { label: string; dot: string }> = {
  done: { label: 'Concluída', dot: 'bg-emerald-400' },
  in_progress: { label: 'Em andamento', dot: 'bg-blue-400' },
  todo: { label: 'A fazer', dot: 'bg-gray-400' },
  overdue: { label: 'Atrasada', dot: 'bg-red-400' },
  review: { label: 'Em revisão', dot: 'bg-amber-400' },
}

const MOCK_TASKS: Array<{
  id: string
  title: string
  project: string
  status: TaskStatus
  due: string
}> = [
  { id: '1', title: 'Implementar autenticação OAuth', project: 'Redesign Portal TechNova', status: 'in_progress', due: format(addDays(now, 2), 'yyyy-MM-dd') },
  { id: '2', title: 'Criar componentes do Design System', project: 'Redesign Portal TechNova', status: 'review', due: format(addDays(now, 1), 'yyyy-MM-dd') },
  { id: '3', title: 'Integrar gateway de pagamento', project: 'E-commerce Bloom', status: 'todo', due: format(addDays(now, 4), 'yyyy-MM-dd') },
  { id: '4', title: 'Corrigir layout mobile do checkout', project: 'E-commerce Bloom', status: 'overdue', due: format(addDays(now, -1), 'yyyy-MM-dd') },
  { id: '5', title: 'Testes unitários módulo auth', project: 'App Mobile Vertigo', status: 'done', due: format(addDays(now, -2), 'yyyy-MM-dd') },
]

const nextDeadline = MOCK_PROJECTS.reduce((closest, p) => {
  const d = new Date(p.deadline)
  return d > now && d < new Date(closest) ? p.deadline : closest
}, MOCK_PROJECTS[0].deadline)

/* ─── KPI Card ─── */

function KpiCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string
  value: string
  icon: React.ElementType
  color: string
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-heading text-3xl font-bold">{value}</p>
        </div>
        <div
          className="flex size-11 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="size-5" style={{ color }} />
        </div>
      </div>
      <div
        className="absolute -bottom-6 -right-6 size-24 rounded-full opacity-[0.04] transition-opacity group-hover:opacity-[0.08]"
        style={{ backgroundColor: color }}
      />
    </div>
  )
}

/* ─── Section wrapper ─── */

function Section({
  title,
  icon: Icon,
  action,
  children,
}: {
  title: string
  icon: React.ElementType
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <Icon className="size-4" />
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

/* ─── Page ─── */

export function TeamDashboardPage() {
  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold">
          Bom dia, Equipe!
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {format(now, "EEEE, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          label="Minhas Tarefas"
          value="12"
          icon={ClipboardList}
          color="#818cf8"
        />
        <KpiCard
          label="Horas esta semana"
          value="34h"
          icon={Clock}
          color="#0ea5e9"
        />
        <KpiCard
          label="Próximo deadline"
          value={format(new Date(nextDeadline), 'dd MMM', { locale: ptBR })}
          icon={CalendarClock}
          color="#f59e0b"
        />
      </div>

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Meus Projetos */}
        <div className="space-y-6 lg:col-span-2">
          <Section
            title="Meus Projetos"
            icon={FolderKanban}
            action={
              <Link
                to="/app/projects"
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Ver todos <ArrowRight className="size-3" />
              </Link>
            }
          >
            <div className="grid gap-3 sm:grid-cols-2">
              {MOCK_MY_PROJECTS.map((project) => {
                const progress = project.progress ?? 0
                return (
                  <Link
                    key={project.id}
                    to={`/app/projects/${project.id}`}
                    className="group rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/20 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{project.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {project.role}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-primary">
                        {progress}%
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    {project.deadline && (
                      <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Calendar className="size-3" />
                        {format(new Date(project.deadline), 'dd MMM yyyy', { locale: ptBR })}
                      </p>
                    )}
                  </Link>
                )
              })}
            </div>
          </Section>
        </div>

        {/* Tarefas Recentes */}
        <div>
          <Section title="Tarefas Recentes" icon={ListTodo}>
            <div className="rounded-xl border border-border bg-card">
              <div className="divide-y divide-border">
                {MOCK_TASKS.map((task) => {
                  const cfg = STATUS_CONFIG[task.status]
                  const overdue = isPast(new Date(task.due)) && task.status !== 'done'
                  return (
                    <div key={task.id} className="flex items-center gap-3 px-4 py-3">
                      <div className={`size-2 shrink-0 rounded-full ${cfg.dot}`} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{task.title}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {task.project}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 text-[11px] ${
                          overdue ? 'text-red-400' : 'text-muted-foreground'
                        }`}
                      >
                        {format(new Date(task.due), 'dd MMM', { locale: ptBR })}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </Section>
        </div>
      </div>
    </div>
  )
}
