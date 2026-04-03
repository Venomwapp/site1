import { Link, useNavigate, useParams } from 'react-router-dom'
import { useSwitchableProjectBoards } from '@/hooks/tasks/useSwitchableProjectBoards'
import { KanbanProjectBoard } from '@/components/shared/KanbanProjectBoard'
import { Button } from '@/components/ui/button'
import { Columns3, FolderKanban } from 'lucide-react'

export function TeamKanbanPage() {
  const { projectId } = useParams<{ projectId?: string }>()
  const navigate = useNavigate()
  const { data: projects = [], isLoading } = useSwitchableProjectBoards()

  if (projectId) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-3">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">Kanban</h1>
            <p className="text-sm text-muted-foreground">
              Quadro independente — filtros por projeto, equipe e mais, dentro do painel abaixo.
            </p>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link to="/app/kanban">Outros projetos</Link>
          </Button>
        </header>
        <div className="min-h-0 flex-1 overflow-hidden rounded-2xl border border-border bg-card">
          <KanbanProjectBoard
            projectId={projectId}
            onProjectChange={(id) => navigate(`/app/kanban/${id}`, { replace: true })}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <header>
        <div className="mb-2 flex items-center gap-2 text-primary">
          <Columns3 className="size-8" />
        </div>
        <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">Kanban</h1>
        <p className="mt-1 max-w-xl text-muted-foreground">
          Todos os projetos aos quais você tem acesso. O quadro é criado automaticamente na primeira abertura, se ainda não existir.
        </p>
      </header>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Carregando projetos…</p>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-10 text-center">
          <p className="text-muted-foreground">Nenhum projeto disponível para sua conta.</p>
          <Button className="mt-4" asChild>
            <Link to="/app/projects">Ir para projetos</Link>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <li key={p.projectId}>
              <Link
                to={`/app/kanban/${p.projectId}`}
                className="flex flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:border-primary/40 hover:bg-muted/30"
              >
                <FolderKanban className="mb-3 size-8 text-primary" />
                <span className="font-heading text-lg font-semibold text-foreground">{p.name}</span>
                <span className="mt-2 text-sm text-muted-foreground">Abrir quadro Kanban</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
