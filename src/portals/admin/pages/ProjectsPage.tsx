import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, FolderKanban, Calendar, Users, DollarSign } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { MOCK_PROJECTS, getUserInitials } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { format } from 'date-fns'

type TabId = 'all' | 'em_andamento' | 'concluido' | 'planejamento'

const TABS: { id: TabId; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'em_andamento', label: 'Em andamento' },
  { id: 'concluido', label: 'Concluídos' },
  { id: 'planejamento', label: 'Planejamento' },
]

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

function statusBadgeClass(status: string) {
  switch (status) {
    case 'em_andamento':
      return 'border-0 bg-primary/15 text-primary'
    case 'concluido':
      return 'border-0 bg-emerald-500/15 text-emerald-600'
    case 'planejamento':
      return 'border-0 bg-blue-500/15 text-blue-600'
    case 'pausado':
      return 'border-0 bg-amber-500/15 text-amber-600'
    default:
      return 'border-0 bg-muted text-muted-foreground'
  }
}

function statusLabel(status: string) {
  switch (status) {
    case 'em_andamento':
      return 'Em andamento'
    case 'concluido':
      return 'Concluído'
    case 'planejamento':
      return 'Planejamento'
    case 'pausado':
      return 'Pausado'
    default:
      return status
  }
}

function formatDeadline(isoDate: string) {
  return format(new Date(`${isoDate}T12:00:00`), 'dd/MM/yyyy')
}

export function AdminProjectsPage() {
  const [tab, setTab] = useState<TabId>('all')

  const filtered =
    tab === 'all' ? MOCK_PROJECTS : MOCK_PROJECTS.filter(p => p.status === tab)

  return (
    <div className="min-h-full bg-background p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-sm">
              <FolderKanban className="size-5" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                Projetos
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Gerencie projetos, prazos e equipes
              </p>
            </div>
          </div>
          <Link
            to="/admin/projects/new"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            <Plus className="size-4" />
            Novo Projeto
          </Link>
        </header>

        <div
          className="flex flex-wrap gap-2 rounded-xl border border-border bg-card p-1.5"
          role="tablist"
          aria-label="Filtrar projetos"
        >
          {TABS.map(t => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'rounded-lg px-4 py-2 text-sm font-medium transition-colors',
                tab === t.id
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-16 text-center">
            <FolderKanban className="mb-3 size-10 text-muted-foreground" />
            <p className="font-medium text-foreground">Nenhum projeto nesta aba</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Altere o filtro ou crie um novo projeto para começar.
            </p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map(project => {
              const progress = Math.min(100, Math.max(0, project.progress))
              const members = project.members ?? []
              const visible = members.slice(0, 4)
              const extra = members.length - visible.length

              return (
                <li key={project.id}>
                  <Link
                    to={`/admin/projects/${project.id}`}
                    className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:border-primary/25 hover:shadow-md hover:shadow-primary/5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-semibold text-foreground group-hover:text-primary">
                          {project.name}
                        </p>
                        <p className="mt-0.5 truncate text-sm text-muted-foreground">
                          {project.partner?.name ?? 'Sem parceiro'}
                        </p>
                      </div>
                      <Badge
                        variant="secondary"
                        className={cn('shrink-0', statusBadgeClass(project.status))}
                      >
                        {statusLabel(project.status)}
                      </Badge>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Progresso</span>
                        <span className="font-medium text-foreground">{progress}%</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="size-3.5 shrink-0 text-primary/80" />
                        <span className="text-foreground">{formatDeadline(project.deadline)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <DollarSign className="size-3.5 shrink-0 text-primary/80" />
                        <span className="font-medium text-foreground">
                          {brl.format(project.budget)}
                        </span>
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Users className="size-3.5" />
                        Equipe
                      </span>
                      <div className="flex -space-x-2">
                        {visible.map(m => (
                          <span
                            key={m.user_id}
                            title={getUserInitials(m.user_id)}
                            className="flex size-8 items-center justify-center rounded-full border-2 border-card bg-muted text-[10px] font-bold text-foreground"
                          >
                            {getUserInitials(m.user_id)}
                          </span>
                        ))}
                        {extra > 0 && (
                          <span className="flex size-8 items-center justify-center rounded-full border-2 border-card bg-primary/15 text-[10px] font-bold text-primary">
                            +{extra}
                          </span>
                        )}
                        {members.length === 0 && (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </div>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
