import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatDistanceToNow, format, isPast } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  FolderKanban,
  DollarSign,
  Target,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Clock,
  Package,
  Activity,
  Users,
  TrendingUp,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  useAdminStats,
  useActiveProjects,
  usePendingDeliverables,
  useRecentActivity,
  useLeadStages,
  useLeadsPipeline,
  type ActiveProject,
  type PendingDeliverable,
  type ActivityItem,
  type LeadWithStage,
  type LeadStage,
} from '@/hooks/dashboard/useAdminDashboard'

/* ─── Skeleton primitives ─── */

function SkeletonPulse({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted ${className ?? ''}`} />
}

/* ─── KPI Card ─── */

function KpiCard({
  label,
  value,
  icon: Icon,
  color,
  trend,
}: {
  label: string
  value: string
  icon: React.ElementType
  color: string
  trend?: string
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-heading text-3xl font-bold">{value}</p>
          {trend && (
            <p className="mt-1 flex items-center gap-1 text-xs text-emerald-400">
              <TrendingUp className="size-3" />
              {trend}
            </p>
          )}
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

function KpiSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-start justify-between">
        <div className="space-y-3">
          <SkeletonPulse className="h-3 w-20" />
          <SkeletonPulse className="h-8 w-28" />
        </div>
        <SkeletonPulse className="size-11 rounded-xl" />
      </div>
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

/* ─── Section 2: Active projects ─── */

function ProjectRow({ project }: { project: ActiveProject }) {
  const progress = project.progress ?? 0
  const isOverdue = project.deadline ? isPast(new Date(project.deadline)) : false

  return (
    <Link
      to={`/admin/projects/${project.id}`}
      className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/20 hover:shadow-sm"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{project.name}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {project.partner?.name ?? 'Sem parceiro'}
        </p>
      </div>

      {/* Progress bar */}
      <div className="hidden w-32 sm:block">
        <div className="mb-1 flex items-center justify-between">
          <span className="text-[10px] font-semibold text-muted-foreground">{progress}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Deadline */}
      {project.deadline && (
        <span
          className={`hidden items-center gap-1 text-xs md:flex ${
            isOverdue ? 'text-red-400' : 'text-muted-foreground'
          }`}
        >
          <Calendar className="size-3" />
          {format(new Date(project.deadline), 'dd MMM', { locale: ptBR })}
        </span>
      )}

      {/* Member avatars */}
      <div className="hidden items-center -space-x-2 lg:flex">
        {project.members.slice(0, 4).map((m, i) => (
          <Avatar key={m.user_id} className="size-7 border-2 border-card">
            <AvatarFallback className="bg-primary/15 text-[10px] font-semibold text-primary">
              {m.user_id.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        ))}
        {project.members.length > 4 && (
          <div className="flex size-7 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] font-semibold text-muted-foreground">
            +{project.members.length - 4}
          </div>
        )}
      </div>

      <ArrowRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </Link>
  )
}

function ProjectsSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1 space-y-2">
              <SkeletonPulse className="h-4 w-40" />
              <SkeletonPulse className="h-3 w-24" />
            </div>
            <SkeletonPulse className="hidden h-2 w-32 sm:block" />
            <SkeletonPulse className="hidden h-3 w-16 md:block" />
          </div>
        </div>
      ))}
    </div>
  )
}

/* ─── Section 3: Pending deliverables ─── */

function DeliverableRow({ d }: { d: PendingDeliverable }) {
  const isOverdue = d.due_date ? isPast(new Date(d.due_date)) : false

  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:border-amber-500/20">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
        <Package className="size-4 text-amber-400" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{d.name}</p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {d.project?.name ?? 'Projeto'}
        </p>
      </div>
      {d.due_date && (
        <span
          className={`flex items-center gap-1 text-xs ${
            isOverdue ? 'text-red-400' : 'text-muted-foreground'
          }`}
        >
          <Clock className="size-3" />
          {format(new Date(d.due_date), 'dd MMM', { locale: ptBR })}
        </span>
      )}
      <Badge className="shrink-0 border-0 bg-amber-500/15 text-xs text-amber-400">
        Aguardando
      </Badge>
    </div>
  )
}

function DeliverablesSkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
          <SkeletonPulse className="size-9 rounded-lg" />
          <div className="flex-1 space-y-2">
            <SkeletonPulse className="h-4 w-36" />
            <SkeletonPulse className="h-3 w-20" />
          </div>
          <SkeletonPulse className="h-5 w-20 rounded-full" />
        </div>
      ))}
    </div>
  )
}

/* ─── Section 4: Recent activity ─── */

const ACTION_LABELS: Record<string, string> = {
  created: 'criou',
  updated: 'atualizou',
  completed: 'completou',
  commented: 'comentou em',
  moved: 'moveu',
  assigned: 'atribuiu',
  deleted: 'deletou',
  status_changed: 'alterou status de',
}

function ActivityRow({ item }: { item: ActivityItem }) {
  return (
    <div className="flex items-start gap-3 py-3">
      <Avatar className="mt-0.5 size-7 shrink-0">
        <AvatarFallback className="bg-primary/15 text-[10px] font-semibold text-primary">
          {(item.user_id ?? 'U').slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-medium">{(item.user_id ?? '').slice(0, 8)}</span>
          {' '}
          <span className="text-muted-foreground">
            {ACTION_LABELS[item.action] ?? item.action}
          </span>
          {' '}
          <span className="font-medium">{item.task?.title ?? 'tarefa'}</span>
        </p>
        {item.created_at && (
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(item.created_at), {
              addSuffix: true,
              locale: ptBR,
            })}
          </p>
        )}
      </div>
    </div>
  )
}

function ActivitySkeleton() {
  return (
    <div className="space-y-1 divide-y divide-border">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-start gap-3 py-3">
          <SkeletonPulse className="size-7 rounded-full" />
          <div className="flex-1 space-y-2">
            <SkeletonPulse className="h-3.5 w-64" />
            <SkeletonPulse className="h-3 w-20" />
          </div>
        </div>
      ))}
    </div>
  )
}

/* ─── Section 5: Leads pipeline ─── */

function LeadsPipeline({
  stages,
  leads,
}: {
  stages: LeadStage[]
  leads: LeadWithStage[]
}) {
  const navigate = useNavigate()

  const grouped = useMemo(() => {
    const map = new Map<string, LeadWithStage[]>()
    for (const stage of stages) {
      map.set(stage.id, [])
    }
    for (const lead of leads) {
      if (lead.stage_id && map.has(lead.stage_id)) {
        map.get(lead.stage_id)!.push(lead)
      }
    }
    return map
  }, [stages, leads])

  return (
    <div className="flex gap-3 overflow-x-auto pb-2">
      {stages.map((stage) => {
        const stageLeads = grouped.get(stage.id) ?? []
        return (
          <div
            key={stage.id}
            className="w-56 shrink-0 rounded-xl border border-border bg-card"
          >
            <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
              <div
                className="size-2.5 rounded-full"
                style={{ backgroundColor: stage.color ?? '#666' }}
              />
              <span className="text-xs font-semibold">{stage.name}</span>
              <span className="ml-auto text-[10px] text-muted-foreground">
                {stageLeads.length}
              </span>
            </div>
            <div className="max-h-48 space-y-1.5 overflow-y-auto p-2">
              {stageLeads.length === 0 ? (
                <p className="py-4 text-center text-[10px] italic text-muted-foreground">
                  Vazio
                </p>
              ) : (
                stageLeads.slice(0, 5).map((lead) => (
                  <button
                    key={lead.id}
                    onClick={() => navigate('/admin/leads')}
                    className="w-full rounded-lg border border-border bg-background p-2.5 text-left transition-all hover:border-primary/20"
                  >
                    <p className="truncate text-xs font-medium">{lead.name}</p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-[10px] text-muted-foreground">
                        {lead.company ?? '—'}
                      </span>
                      {lead.ai_qualification_score != null && (
                        <Badge
                          className={`h-4 border-0 px-1.5 text-[10px] ${
                            lead.ai_qualification_score >= 70
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : lead.ai_qualification_score >= 40
                                ? 'bg-amber-500/15 text-amber-400'
                                : 'bg-gray-500/15 text-gray-400'
                          }`}
                        >
                          {lead.ai_qualification_score}
                        </Badge>
                      )}
                    </div>
                  </button>
                ))
              )}
              {stageLeads.length > 5 && (
                <p className="py-1 text-center text-[10px] text-muted-foreground">
                  +{stageLeads.length - 5} mais
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function PipelineSkeleton() {
  return (
    <div className="flex gap-3 overflow-hidden">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="w-56 shrink-0 rounded-xl border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
            <SkeletonPulse className="size-2.5 rounded-full" />
            <SkeletonPulse className="h-3 w-16" />
          </div>
          <div className="space-y-1.5 p-2">
            {Array.from({ length: 2 }).map((_, j) => (
              <SkeletonPulse key={j} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

/* ─── Page ─── */

export function AdminDashboardPage() {
  const { data: stats, isLoading: loadingStats } = useAdminStats()
  const { data: projects = [], isLoading: loadingProjects } = useActiveProjects()
  const { data: deliverables = [], isLoading: loadingDeliverables } = usePendingDeliverables()
  const { data: activities = [], isLoading: loadingActivity } = useRecentActivity()
  const { data: stages = [], isLoading: loadingStages } = useLeadStages()
  const { data: leads = [], isLoading: loadingLeads } = useLeadsPipeline()

  const currencyFmt = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold">Dashboard</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Visão executiva do negócio em tempo real.
        </p>
      </div>

      {/* Seção 1 — KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loadingStats ? (
          Array.from({ length: 4 }).map((_, i) => <KpiSkeleton key={i} />)
        ) : (
          <>
            <KpiCard
              label="Projetos ativos"
              value={String(stats?.activeProjects ?? 0)}
              icon={FolderKanban}
              color="#22d4a0"
            />
            <KpiCard
              label="Faturamento do mês"
              value={currencyFmt.format(stats?.monthlyRevenue ?? 0)}
              icon={DollarSign}
              color="#0ea5e9"
            />
            <KpiCard
              label="Leads novos (7d)"
              value={String(stats?.newLeads ?? 0)}
              icon={Target}
              color="#818cf8"
            />
            <KpiCard
              label="Tarefas em atraso"
              value={String(stats?.overdueTasks ?? 0)}
              icon={AlertTriangle}
              color={
                (stats?.overdueTasks ?? 0) > 0 ? '#ef4444' : '#22d4a0'
              }
            />
          </>
        )}
      </div>

      {/* Grid para seções 2+3 e 4 */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Coluna esquerda: projetos + deliverables */}
        <div className="space-y-6 lg:col-span-2">
          {/* Seção 2 — Projetos em andamento */}
          <Section
            title="Projetos em andamento"
            icon={FolderKanban}
            action={
              <Link
                to="/admin/projects"
                className="flex items-center gap-1 text-xs text-primary hover:underline"
              >
                Ver todos <ArrowRight className="size-3" />
              </Link>
            }
          >
            {loadingProjects ? (
              <ProjectsSkeleton />
            ) : projects.length === 0 ? (
              <EmptyState text="Nenhum projeto em andamento." />
            ) : (
              <div className="space-y-2">
                {projects.map((p) => (
                  <ProjectRow key={p.id} project={p} />
                ))}
              </div>
            )}
          </Section>

          {/* Seção 3 — Entregas aguardando aprovação */}
          <Section
            title="Entregas aguardando aprovação"
            icon={Package}
          >
            {loadingDeliverables ? (
              <DeliverablesSkeleton />
            ) : deliverables.length === 0 ? (
              <EmptyState text="Nenhuma entrega pendente." />
            ) : (
              <div className="space-y-2">
                {deliverables.map((d) => (
                  <DeliverableRow key={d.id} d={d} />
                ))}
              </div>
            )}
          </Section>
        </div>

        {/* Coluna direita: atividade recente */}
        <div>
          <Section title="Atividade recente" icon={Activity}>
            <div className="rounded-xl border border-border bg-card p-4">
              {loadingActivity ? (
                <ActivitySkeleton />
              ) : activities.length === 0 ? (
                <EmptyState text="Nenhuma atividade recente." />
              ) : (
                <div className="divide-y divide-border">
                  {activities.map((a) => (
                    <ActivityRow key={a.id} item={a} />
                  ))}
                </div>
              )}
            </div>
          </Section>
        </div>
      </div>

      {/* Seção 5 — Leads pipeline */}
      <Section
        title="Leads no pipeline"
        icon={Target}
        action={
          <Link
            to="/admin/leads"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            Ver CRM <ArrowRight className="size-3" />
          </Link>
        }
      >
        {loadingStages || loadingLeads ? (
          <PipelineSkeleton />
        ) : stages.length === 0 ? (
          <EmptyState text="Configure os estágios do pipeline em Leads." />
        ) : (
          <LeadsPipeline stages={stages} leads={leads} />
        )}
      </Section>
    </div>
  )
}

/* ─── Empty state ─── */

function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-border text-center">
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  )
}
