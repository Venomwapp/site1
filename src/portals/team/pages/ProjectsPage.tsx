import { Link } from 'react-router-dom'
import { format, isPast } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  FolderKanban,
  Calendar,
  ArrowRight,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { MOCK_PROJECTS } from '@/lib/mock-data'

const STATUS_MAP: Record<string, { label: string; className: string }> = {
  em_andamento: { label: 'Em andamento', className: 'bg-blue-500/15 text-blue-400' },
  concluido: { label: 'Concluído', className: 'bg-emerald-500/15 text-emerald-400' },
  planejamento: { label: 'Planejamento', className: 'bg-amber-500/15 text-amber-400' },
  pausado: { label: 'Pausado', className: 'bg-gray-500/15 text-gray-400' },
}

export function TeamProjectsPage() {
  const projects = MOCK_PROJECTS.slice(0, 4)

  return (
    <div className="mx-auto max-w-[1400px] space-y-8">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold">Meus Projetos</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Projetos em que você está envolvido.
        </p>
      </div>

      {/* Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {projects.map((project) => {
          const progress = project.progress ?? 0
          const overdue = project.deadline ? isPast(new Date(project.deadline)) : false
          const statusCfg = STATUS_MAP[project.status] ?? STATUS_MAP.em_andamento

          return (
            <Link
              key={project.id}
              to={`/app/projects/${project.id}`}
              className="group flex flex-col rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <FolderKanban className="size-5 text-primary" />
                </div>
                <Badge className={`shrink-0 border-0 text-[10px] ${statusCfg.className}`}>
                  {statusCfg.label}
                </Badge>
              </div>

              <div className="mt-3 min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{project.name}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {project.partner?.name ?? 'Sem parceiro'}
                </p>
              </div>

              {/* Progress */}
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-muted-foreground">Progresso</span>
                  <span className="text-xs font-semibold text-primary">{progress}%</span>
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
                <div className="mt-3 flex items-center justify-between">
                  <span
                    className={`flex items-center gap-1 text-[11px] ${
                      overdue ? 'text-red-400' : 'text-muted-foreground'
                    }`}
                  >
                    <Calendar className="size-3" />
                    {format(new Date(project.deadline), 'dd MMM yyyy', { locale: ptBR })}
                  </span>
                  <ArrowRight className="size-3.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              )}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
