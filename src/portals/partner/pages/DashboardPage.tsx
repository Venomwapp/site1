import { format, addDays, isPast } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  FolderKanban,
  Package,
  DollarSign,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { MOCK_PROJECTS, MOCK_DELIVERABLES } from '@/lib/mock-data'

const now = new Date()

const PARTNER_PROJECTS = MOCK_PROJECTS.slice(0, 2).map((p) => ({
  ...p,
  nextMilestone: format(addDays(now, Math.floor(Math.random() * 20) + 3), 'yyyy-MM-dd'),
}))

type DeliverableStatus = 'approved' | 'in_review' | 'pending' | 'rejected'

const DELIVERABLE_STATUS: Record<DeliverableStatus, { label: string; className: string }> = {
  approved: { label: 'Aprovado', className: 'bg-emerald-500/15 text-emerald-400' },
  in_review: { label: 'Em revisão', className: 'bg-amber-500/15 text-amber-400' },
  pending: { label: 'Pendente', className: 'bg-blue-500/15 text-blue-400' },
  rejected: { label: 'Recusado', className: 'bg-red-500/15 text-red-400' },
}

const PARTNER_DELIVERABLES: Array<{
  id: string
  name: string
  project: string
  status: DeliverableStatus
  due: string
}> = [
  { id: '1', name: 'Design System', project: 'Redesign Portal TechNova', status: 'in_review', due: format(addDays(now, 2), 'yyyy-MM-dd') },
  { id: '2', name: 'Protótipo Mobile', project: 'App Mobile Vertigo', status: 'pending', due: format(addDays(now, 5), 'yyyy-MM-dd') },
  { id: '3', name: 'Homepage Final', project: 'Redesign Portal TechNova', status: 'approved', due: format(addDays(now, -3), 'yyyy-MM-dd') },
  { id: '4', name: 'Fluxo de Onboarding', project: 'App Mobile Vertigo', status: 'in_review', due: format(addDays(now, 7), 'yyyy-MM-dd') },
  { id: '5', name: 'Relatório de Performance', project: 'Redesign Portal TechNova', status: 'rejected', due: format(addDays(now, -1), 'yyyy-MM-dd') },
]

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

export function PartnerDashboardPage() {
  const currencyFmt = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  })

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold">
          Bem-vindo, Parceiro!
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Acompanhe o andamento dos seus projetos e entregas.
        </p>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard
          label="Projetos Ativos"
          value="2"
          icon={FolderKanban}
          color="#22d4a0"
        />
        <KpiCard
          label="Entregas Pendentes"
          value="3"
          icon={Package}
          color="#f59e0b"
        />
        <KpiCard
          label="Próximo Pagamento"
          value={currencyFmt.format(25000)}
          icon={DollarSign}
          color="#0ea5e9"
        />
      </div>

      {/* Main grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Seus Projetos */}
        <div className="space-y-6 lg:col-span-2">
          <Section title="Seus Projetos" icon={FolderKanban}>
            <div className="space-y-3">
              {PARTNER_PROJECTS.map((project) => {
                const progress = project.progress ?? 0
                const overdue = isPast(new Date(project.deadline))
                return (
                  <div
                    key={project.id}
                    className="rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-base font-semibold">{project.name}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {project.description}
                        </p>
                      </div>
                      <span className="shrink-0 font-heading text-2xl font-bold text-primary">
                        {progress}%
                      </span>
                    </div>

                    <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all duration-500"
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                      <span className={`flex items-center gap-1 ${overdue ? 'text-red-400' : ''}`}>
                        <Calendar className="size-3" />
                        Deadline: {format(new Date(project.deadline), 'dd MMM yyyy', { locale: ptBR })}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="size-3" />
                        Próximo marco: {format(new Date(project.nextMilestone), 'dd MMM', { locale: ptBR })}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </Section>
        </div>

        {/* Últimas Entregas */}
        <div>
          <Section title="Últimas Entregas" icon={Package}>
            <div className="rounded-xl border border-border bg-card">
              <div className="divide-y divide-border">
                {PARTNER_DELIVERABLES.map((d) => {
                  const cfg = DELIVERABLE_STATUS[d.status]
                  return (
                    <div key={d.id} className="flex items-center gap-3 px-4 py-3">
                      <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted">
                        {d.status === 'approved' ? (
                          <CheckCircle2 className="size-4 text-emerald-400" />
                        ) : d.status === 'rejected' ? (
                          <AlertCircle className="size-4 text-red-400" />
                        ) : (
                          <Package className="size-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{d.name}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {d.project}
                        </p>
                      </div>
                      <Badge className={`shrink-0 border-0 text-[10px] ${cfg.className}`}>
                        {cfg.label}
                      </Badge>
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
