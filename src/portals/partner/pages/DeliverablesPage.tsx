import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  CheckCircle2,
  Clock,
  Loader2,
  Eye,
  MessageSquare,
  ArrowRight,
} from 'lucide-react'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { ProgressRing } from '@/components/shared/ProgressRing'
import { DeliverableSheet } from '@/components/shared/DeliverableSheet'
import { usePartnerDeliverables, type Deliverable } from '@/hooks/partner/usePartnerDeliverables'

const PHASE_EMOJI: Record<string, string> = {
  'Discovery': '🔍',
  'Design': '🎨',
  'UI/UX': '🎨',
  'Desenvolvimento': '⚙️',
  'Dev': '⚙️',
  'Frontend': '💻',
  'Backend': '🖥️',
  'QA': '🧪',
  'Testes': '🧪',
  'Deploy': '🚀',
  'Lançamento': '🚀',
  'Conteúdo': '📝',
  'SEO': '📊',
  'Infraestrutura': '🏗️',
}

function getPhaseEmoji(phase: string | null): string {
  if (!phase) return '📦'
  return PHASE_EMOJI[phase] ?? '📦'
}

const STATUS_CONFIG: Record<string, { label: string; className: string; sort: number }> = {
  in_review: { label: 'Aguardando aprovação', className: 'bg-foreground text-background', sort: 0 },
  in_progress: { label: 'Em andamento', className: 'bg-amber-100 text-amber-700', sort: 1 },
  approved: { label: 'Concluída', className: 'bg-emerald-100 text-emerald-700', sort: 2 },
  completed: { label: 'Concluída', className: 'bg-emerald-100 text-emerald-700', sort: 2 },
  pending: { label: 'Próxima', className: 'bg-gray-100 text-gray-500', sort: 3 },
  rejected: { label: 'Revisão solicitada', className: 'bg-red-100 text-red-600', sort: 4 },
}

type TabFilter = 'all' | 'in_review' | 'in_progress' | 'completed'

interface PhaseProgress {
  phase: string
  total: number
  done: number
}

const SECTION_ORDER = ['in_review', 'in_progress', 'completed', 'pending'] as const
const SECTION_LABELS: Record<string, string> = {
  in_review: 'Aguardando sua aprovação',
  in_progress: 'Em andamento',
  completed: 'Concluídas',
  pending: 'Próximas',
}

export function PartnerDeliverablesPage() {
  const { data: deliverables = [], isLoading } = usePartnerDeliverables()
  const [activeTab, setActiveTab] = useState<TabFilter>('all')
  const [selectedDeliverable, setSelectedDeliverable] = useState<Deliverable | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const navigate = useNavigate()

  const stats = useMemo(() => {
    const total = deliverables.length
    const approved = deliverables.filter(
      (d) => d.status === 'approved' || d.status === 'completed',
    ).length
    const inProgress = deliverables.filter((d) => d.status === 'in_progress').length
    const inReview = deliverables.filter((d) => d.status === 'in_review').length
    const percent = total > 0 ? Math.round((approved / total) * 100) : 0

    return { total, approved, inProgress, inReview, percent }
  }, [deliverables])

  const phaseProgress = useMemo<PhaseProgress[]>(() => {
    const map = new Map<string, { total: number; done: number }>()
    for (const d of deliverables) {
      const phase = d.phase ?? 'Geral'
      const entry = map.get(phase) ?? { total: 0, done: 0 }
      entry.total++
      if (d.status === 'approved' || d.status === 'completed') entry.done++
      map.set(phase, entry)
    }
    return Array.from(map.entries()).map(([phase, v]) => ({ phase, ...v }))
  }, [deliverables])

  const filteredDeliverables = useMemo(() => {
    if (activeTab === 'all') return deliverables
    if (activeTab === 'completed')
      return deliverables.filter((d) => d.status === 'approved' || d.status === 'completed')
    return deliverables.filter((d) => d.status === activeTab)
  }, [deliverables, activeTab])

  const grouped = useMemo(() => {
    const groups: Record<string, Deliverable[]> = {}

    for (const d of filteredDeliverables) {
      const normalized =
        d.status === 'approved' || d.status === 'completed'
          ? 'completed'
          : d.status === 'in_review' || d.status === 'rejected'
            ? 'in_review'
            : d.status === 'in_progress'
              ? 'in_progress'
              : 'pending'

      if (!groups[normalized]) groups[normalized] = []
      groups[normalized].push(d)
    }

    return groups
  }, [filteredDeliverables])

  const timelinePhases = useMemo(() => {
    const phases = new Map<string, { start: string | null; end: string | null }>()
    for (const d of deliverables) {
      const phase = d.phase ?? 'Geral'
      if (!phases.has(phase)) phases.set(phase, { start: null, end: null })
      const entry = phases.get(phase)!
      if (d.due_date) {
        if (!entry.end || d.due_date > entry.end) entry.end = d.due_date
      }
      if (d.created_at) {
        if (!entry.start || d.created_at < entry.start) entry.start = d.created_at
      }
    }
    return Array.from(phases.entries()).map(([name, dates]) => ({ name, ...dates }))
  }, [deliverables])

  function handleOpenDeliverable(deliverable: Deliverable) {
    setSelectedDeliverable(deliverable)
    setSheetOpen(true)
  }

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-[1440px] gap-8">
      {/* Main column */}
      <div className="min-w-0 flex-1">
        <h1 className="font-heading text-2xl font-bold text-foreground">Entregas</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Acompanhe o progresso e aprove as entregas do seu projeto.
        </p>

        {/* Stat cards */}
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Progresso Geral"
            value={
              <ProgressRing
                value={stats.percent}
                size={56}
                strokeWidth={6}
                color="#22d4a0"
                trackColor="#e2e4de"
              >
                <span className="text-sm font-bold text-foreground">{stats.percent}%</span>
              </ProgressRing>
            }
          />
          <StatCard
            label="Concluídas"
            value={
              <span className="text-2xl font-bold text-emerald-600">{stats.approved}</span>
            }
            sub={`de ${stats.total}`}
          />
          <StatCard
            label="Em Andamento"
            value={
              <span className="text-2xl font-bold text-amber-600">{stats.inProgress}</span>
            }
          />
          <StatCard
            label="Aguardando Aprovação"
            value={
              <span className="text-2xl font-bold text-foreground">{stats.inReview}</span>
            }
            highlighted
          />
        </div>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as TabFilter)}
          className="mt-8"
        >
          <TabsList className="border border-border bg-white">
            <TabsTrigger
              value="all"
              className="data-[state=active]:bg-foreground data-[state=active]:text-background"
            >
              Todas
            </TabsTrigger>
            <TabsTrigger
              value="in_review"
              className="data-[state=active]:bg-foreground data-[state=active]:text-background"
            >
              Aguardando aprovação
            </TabsTrigger>
            <TabsTrigger
              value="in_progress"
              className="data-[state=active]:bg-foreground data-[state=active]:text-background"
            >
              Em andamento
            </TabsTrigger>
            <TabsTrigger
              value="completed"
              className="data-[state=active]:bg-foreground data-[state=active]:text-background"
            >
              Concluídas
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Grouped list */}
        <div className="mt-6 space-y-8">
          {SECTION_ORDER.map((section) => {
            const items = grouped[section]
            if (!items || items.length === 0) return null
            const isPending = section === 'pending'

            return (
              <div key={section} className={isPending ? 'opacity-50' : ''}>
                <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {section === 'in_review' && (
                    <span className="size-2 rounded-full bg-foreground" />
                  )}
                  {section === 'in_progress' && (
                    <span className="size-2 rounded-full bg-amber-500" />
                  )}
                  {section === 'completed' && (
                    <span className="size-2 rounded-full bg-emerald-500" />
                  )}
                  {section === 'pending' && (
                    <span className="size-2 rounded-full bg-gray-300" />
                  )}
                  {SECTION_LABELS[section]}
                  <span className="text-muted-foreground">({items.length})</span>
                </h3>
                <div className="space-y-2">
                  {items.map((d) => {
                    const st = STATUS_CONFIG[d.status ?? 'pending'] ?? STATUS_CONFIG.pending
                    return (
                      <button
                        key={d.id}
                        onClick={() => handleOpenDeliverable(d)}
                        className="group flex w-full items-center gap-4 rounded-xl border border-border bg-white px-4 py-3.5 text-left transition-all hover:border-primary/30 hover:shadow-sm"
                      >
                        <span className="text-xl">{getPhaseEmoji(d.phase)}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {d.name}
                          </p>
                          {d.phase && (
                            <p className="mt-0.5 text-xs text-muted-foreground">{d.phase}</p>
                          )}
                        </div>
                        {d.due_date && (
                          <span className="hidden text-xs text-muted-foreground sm:block">
                            {format(new Date(d.due_date), "dd MMM", { locale: ptBR })}
                          </span>
                        )}
                        <Badge className={`shrink-0 border-0 text-xs ${st.className}`}>
                          {st.label}
                        </Badge>
                        {d.status === 'in_review' && (
                          <Eye className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}

          {filteredDeliverables.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <CheckCircle2 className="size-12 text-muted" />
              <p className="mt-4 text-sm text-muted-foreground">Nenhuma entrega encontrada.</p>
            </div>
          )}
        </div>
      </div>

      {/* Right sidebar panel - desktop only */}
      <aside className="hidden w-80 shrink-0 lg:block">
        <div className="sticky top-0 space-y-6">
          {/* Progress ring */}
          <SidebarCard title="Progresso Geral">
            <div className="flex justify-center py-2">
              <ProgressRing
                value={stats.percent}
                size={140}
                strokeWidth={12}
                color="#22d4a0"
                trackColor="#e2e4de"
              >
                <div className="text-center">
                  <span className="text-3xl font-bold text-foreground">{stats.percent}%</span>
                  <p className="text-xs text-muted-foreground">concluído</p>
                </div>
              </ProgressRing>
            </div>
          </SidebarCard>

          {/* Phase progress */}
          {phaseProgress.length > 0 && (
            <SidebarCard title="Progresso por Fase">
              <div className="space-y-3">
                {phaseProgress.map((pp) => {
                  const pct = pp.total > 0 ? Math.round((pp.done / pp.total) * 100) : 0
                  return (
                    <div key={pp.phase}>
                      <div className="mb-1 flex items-center justify-between">
                        <span className="text-xs font-medium text-foreground">
                          {getPhaseEmoji(pp.phase)} {pp.phase}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {pp.done}/{pp.total}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </SidebarCard>
          )}

          {/* Timeline */}
          {timelinePhases.length > 0 && (
            <SidebarCard title="Linha do Tempo">
              <div className="relative ml-3 space-y-4 border-l-2 border-border pl-5">
                {timelinePhases.map((tp, idx) => (
                  <div key={tp.name} className="relative">
                    <div
                      className={`absolute -left-[27px] size-3 rounded-full border-2 ${
                        idx < timelinePhases.length - 1
                          ? 'border-primary bg-primary'
                          : 'border-border bg-white'
                      }`}
                    />
                    <p className="text-sm font-medium text-foreground">{tp.name}</p>
                    {tp.start && tp.end && (
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {format(new Date(tp.start), 'dd MMM', { locale: ptBR })} —{' '}
                        {format(new Date(tp.end), 'dd MMM', { locale: ptBR })}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </SidebarCard>
          )}

          {/* Team contacts */}
          <SidebarCard title="Contatos da Equipe">
            <div className="space-y-3">
              <TeamContact
                name="Equipe de Projeto"
                role="Gestão"
                onMessage={() => navigate('/partner/chat')}
              />
              <TeamContact
                name="Suporte Técnico"
                role="Desenvolvimento"
                onMessage={() => navigate('/partner/chat')}
              />
            </div>
          </SidebarCard>
        </div>
      </aside>

      {/* Detail sheet */}
      <DeliverableSheet
        deliverable={selectedDeliverable}
        open={sheetOpen}
        onOpenChange={setSheetOpen}
      />
    </div>
  )
}

/* ─── Sub-components ─── */

function StatCard({
  label,
  value,
  sub,
  highlighted,
}: {
  label: string
  value: React.ReactNode
  sub?: string
  highlighted?: boolean
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-xl border p-4 text-center ${
        highlighted
          ? 'border-foreground bg-foreground'
          : 'border-border bg-white'
      }`}
    >
      <span
        className={`mb-2 text-xs font-semibold uppercase tracking-wider ${
          highlighted ? 'text-muted-foreground' : 'text-muted-foreground'
        }`}
      >
        {label}
      </span>
      <div className={highlighted ? '[&>span]:!text-white' : ''}>{value}</div>
      {sub && <span className="mt-1 text-xs text-muted-foreground">{sub}</span>}
    </div>
  )
}

function SidebarCard({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="rounded-xl border border-border bg-white p-5">
      <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      {children}
    </div>
  )
}

function TeamContact({
  name,
  role,
  onMessage,
}: {
  name: string
  role: string
  onMessage: () => void
}) {
  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="flex items-center gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{name}</p>
        <p className="text-xs text-muted-foreground">{role}</p>
      </div>
      <button
        onClick={onMessage}
        className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
        title="Enviar mensagem"
      >
        <MessageSquare className="size-4" />
      </button>
    </div>
  )
}
