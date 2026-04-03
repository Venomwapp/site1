import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, Calendar, DollarSign, Users, BarChart3, ExternalLink,
  FileText, CheckCircle2, Clock, Package, Edit, FolderKanban,
  MessageSquare, AlertCircle, Download, Image, FileCode, File,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MOCK_PROJECTS, MOCK_USERS, getUserInitials, getUserName } from '@/lib/mock-data'
import { cn } from '@/lib/utils'
import { format, differenceInDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'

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
    case 'em_andamento': return 'Em andamento'
    case 'concluido': return 'Concluído'
    case 'planejamento': return 'Planejamento'
    case 'pausado': return 'Pausado'
    default: return status
  }
}

const MOCK_TASKS = [
  { id: '1', title: 'Implementar autenticação OAuth', status: 'done', assignee_id: '00000000-0000-0000-0000-000000000001', priority: 'high' },
  { id: '2', title: 'Design da tela de onboarding', status: 'in_progress', assignee_id: '00000000-0000-0000-0000-000000000002', priority: 'medium' },
  { id: '3', title: 'Configurar pipeline CI/CD', status: 'in_progress', assignee_id: '00000000-0000-0000-0000-000000000003', priority: 'high' },
  { id: '4', title: 'Testes unitários módulo de pagamento', status: 'todo', assignee_id: '00000000-0000-0000-0000-000000000004', priority: 'medium' },
  { id: '5', title: 'Integração com API de terceiros', status: 'todo', assignee_id: '00000000-0000-0000-0000-000000000005', priority: 'low' },
]

const MOCK_PROJECT_DELIVERABLES = [
  { id: '1', name: 'Design System Completo', status: 'approved', due_date: '2026-03-20', description: 'Biblioteca de componentes UI padronizados' },
  { id: '2', name: 'MVP - Módulo de Autenticação', status: 'in_review', due_date: '2026-04-02', description: 'Login, registro e recuperação de senha' },
  { id: '3', name: 'Dashboard Analytics', status: 'in_progress', due_date: '2026-04-15', description: 'Painel com gráficos e métricas em tempo real' },
  { id: '4', name: 'Documentação Técnica', status: 'pending', due_date: '2026-04-25', description: 'Docs de API, arquitetura e guia de deploy' },
]

const MOCK_FILES = [
  { id: '1', name: 'Briefing_Projeto.pdf', type: 'pdf', size: '2.4 MB', updated: '2026-03-10' },
  { id: '2', name: 'Wireframes_v3.fig', type: 'design', size: '18.7 MB', updated: '2026-03-15' },
  { id: '3', name: 'Contrato_Assinado.pdf', type: 'pdf', size: '1.1 MB', updated: '2026-02-28' },
  { id: '4', name: 'Logo_Final.png', type: 'image', size: '456 KB', updated: '2026-03-12' },
  { id: '5', name: 'API_Docs.md', type: 'code', size: '34 KB', updated: '2026-03-22' },
  { id: '6', name: 'Proposta_Comercial.pdf', type: 'pdf', size: '3.2 MB', updated: '2026-02-20' },
]

const MOCK_RECENT_ACTIVITY = [
  { id: '1', user_id: '00000000-0000-0000-0000-000000000001', action: 'completou a tarefa', target: 'Implementar autenticação OAuth', time: '15 min atrás' },
  { id: '2', user_id: '00000000-0000-0000-0000-000000000002', action: 'enviou entrega para revisão', target: 'Design System Completo', time: '2h atrás' },
  { id: '3', user_id: '00000000-0000-0000-0000-000000000003', action: 'comentou em', target: 'Configurar pipeline CI/CD', time: '4h atrás' },
  { id: '4', user_id: '00000000-0000-0000-0000-000000000004', action: 'moveu tarefa para Em Progresso', target: 'Testes unitários módulo de pagamento', time: '6h atrás' },
  { id: '5', user_id: '00000000-0000-0000-0000-000000000001', action: 'anexou arquivo', target: 'API_Docs.md', time: '1 dia atrás' },
]

function taskStatusBadge(status: string) {
  switch (status) {
    case 'done': return { label: 'Concluída', cls: 'border-0 bg-emerald-500/15 text-emerald-600' }
    case 'in_progress': return { label: 'Em progresso', cls: 'border-0 bg-primary/15 text-primary' }
    case 'todo': return { label: 'A fazer', cls: 'border-0 bg-muted text-muted-foreground' }
    default: return { label: status, cls: 'border-0 bg-muted text-muted-foreground' }
  }
}

function deliverableStatusBadge(status: string) {
  switch (status) {
    case 'approved': return { label: 'Aprovada', cls: 'border-0 bg-emerald-500/15 text-emerald-600' }
    case 'in_review': return { label: 'Em revisão', cls: 'border-0 bg-amber-500/15 text-amber-600' }
    case 'in_progress': return { label: 'Em progresso', cls: 'border-0 bg-primary/15 text-primary' }
    case 'pending': return { label: 'Pendente', cls: 'border-0 bg-muted text-muted-foreground' }
    default: return { label: status, cls: 'border-0 bg-muted text-muted-foreground' }
  }
}

function fileIcon(type: string) {
  switch (type) {
    case 'pdf': return <FileText className="size-5 text-red-500" />
    case 'design': return <Image className="size-5 text-violet-500" />
    case 'image': return <Image className="size-5 text-blue-500" />
    case 'code': return <FileCode className="size-5 text-emerald-500" />
    default: return <File className="size-5 text-muted-foreground" />
  }
}

function priorityDot(priority: string) {
  switch (priority) {
    case 'high': return 'bg-destructive'
    case 'medium': return 'bg-amber-500'
    case 'low': return 'bg-emerald-500'
    default: return 'bg-muted-foreground'
  }
}

export function AdminProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [activeTab, setActiveTab] = useState('overview')

  const project = MOCK_PROJECTS.find(p => p.id === id)

  if (!project) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <AlertCircle className="size-12 text-muted-foreground" />
        <p className="text-lg font-medium text-foreground">Projeto não encontrado</p>
        <Link to="/admin/projects">
          <Button variant="outline" size="sm">
            <ArrowLeft className="size-4" />
            Voltar aos projetos
          </Button>
        </Link>
      </div>
    )
  }

  const progress = Math.min(100, Math.max(0, project.progress))
  const startDate = new Date(`${project.start_date}T12:00:00`)
  const deadline = new Date(`${project.deadline}T12:00:00`)
  const daysLeft = differenceInDays(deadline, new Date())
  const memberUsers = project.members
    .map(m => MOCK_USERS.find(u => u.id === m.user_id))
    .filter(Boolean) as typeof MOCK_USERS

  return (
    <div className="min-h-full bg-background p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Back + Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            to="/admin/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Voltar aos projetos
          </Link>
          <div className="flex gap-2">
            <Link to={`/admin/kanban/${project.id}`}>
              <Button variant="default" size="lg">
                <FolderKanban className="size-4" />
                Abrir Board
              </Button>
            </Link>
            <Button variant="outline" size="lg">
              <Edit className="size-4" />
              Editar Projeto
            </Button>
          </div>
        </div>

        {/* Header */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                  {project.name}
                </h1>
                <Badge variant="secondary" className={cn(statusBadgeClass(project.status))}>
                  {statusLabel(project.status)}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                Parceiro: <span className="font-medium text-foreground">{project.partner?.name}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <DollarSign className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Orçamento</p>
                <p className="text-lg font-bold text-foreground">{brl.format(project.budget)}</p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <BarChart3 className="size-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-muted-foreground">Progresso</p>
                <p className="text-lg font-bold text-foreground">{progress}%</p>
              </div>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <Calendar className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Prazo</p>
                <p className="text-lg font-bold text-foreground">
                  {format(deadline, 'dd MMM yyyy', { locale: ptBR })}
                </p>
                <p className={cn(
                  'text-xs font-medium',
                  daysLeft < 0 ? 'text-destructive' : daysLeft <= 7 ? 'text-amber-600' : 'text-muted-foreground'
                )}>
                  {daysLeft < 0 ? `${Math.abs(daysLeft)} dias atrasado` : `${daysLeft} dias restantes`}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <Users className="size-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Equipe</p>
                <p className="text-lg font-bold text-foreground">{memberUsers.length} membros</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="rounded-xl border border-border bg-card p-1.5 shadow-sm">
            <TabsList variant="default" className="w-full">
              <TabsTrigger value="overview">Visão Geral</TabsTrigger>
              <TabsTrigger value="tasks">Tarefas</TabsTrigger>
              <TabsTrigger value="deliverables">Entregas</TabsTrigger>
              <TabsTrigger value="files">Arquivos</TabsTrigger>
            </TabsList>
          </div>

          {/* Visão Geral */}
          <TabsContent value="overview" className="mt-0 space-y-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {/* Description + Timeline */}
              <div className="space-y-6 lg:col-span-2">
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                  <h2 className="font-heading text-lg font-semibold text-foreground">Descrição</h2>
                  <p className="mt-3 leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>
                </div>

                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                  <h2 className="font-heading text-lg font-semibold text-foreground">Cronograma</h2>
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-secondary p-4">
                      <p className="text-xs font-medium text-muted-foreground">Início</p>
                      <p className="mt-1 font-semibold text-foreground">
                        {format(startDate, "dd 'de' MMMM, yyyy", { locale: ptBR })}
                      </p>
                    </div>
                    <div className="rounded-lg bg-secondary p-4">
                      <p className="text-xs font-medium text-muted-foreground">Prazo Final</p>
                      <p className="mt-1 font-semibold text-foreground">
                        {format(deadline, "dd 'de' MMMM, yyyy", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{format(startDate, 'dd/MM', { locale: ptBR })}</span>
                      <span>Hoje</span>
                      <span>{format(deadline, 'dd/MM', { locale: ptBR })}</span>
                    </div>
                    <div className="relative mt-1 h-2 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                  <h2 className="font-heading text-lg font-semibold text-foreground">Atividade Recente</h2>
                  <div className="mt-4 space-y-0">
                    {MOCK_RECENT_ACTIVITY.map((activity, idx) => (
                      <div
                        key={activity.id}
                        className={cn(
                          'flex items-start gap-3 py-3',
                          idx < MOCK_RECENT_ACTIVITY.length - 1 && 'border-b border-border'
                        )}
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-foreground">
                          {getUserInitials(activity.user_id)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-foreground">
                            <span className="font-medium">{getUserName(activity.user_id)}</span>
                            {' '}{activity.action}{' '}
                            <span className="font-medium">{activity.target}</span>
                          </p>
                          <p className="mt-0.5 text-xs text-muted-foreground">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Team Members Sidebar */}
              <div className="space-y-6">
                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                  <h2 className="font-heading text-lg font-semibold text-foreground">Equipe do Projeto</h2>
                  <div className="mt-4 space-y-3">
                    {memberUsers.length === 0 && (
                      <p className="text-sm text-muted-foreground">Nenhum membro atribuído</p>
                    )}
                    {memberUsers.map(user => (
                      <div key={user.id} className="flex items-center gap-3 rounded-lg bg-secondary p-3">
                        <span className="flex size-9 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                          {getUserInitials(user.id)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">{user.full_name}</p>
                          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
                  <h2 className="font-heading text-lg font-semibold text-foreground">Informações</h2>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Criado em</dt>
                      <dd className="font-medium text-foreground">
                        {format(new Date(project.created_at), 'dd/MM/yyyy', { locale: ptBR })}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Duração total</dt>
                      <dd className="font-medium text-foreground">
                        {differenceInDays(deadline, startDate)} dias
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Status</dt>
                      <dd>
                        <Badge variant="secondary" className={cn('text-[10px]', statusBadgeClass(project.status))}>
                          {statusLabel(project.status)}
                        </Badge>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Tarefas */}
          <TabsContent value="tasks" className="mt-0 space-y-4">
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-heading text-lg font-semibold text-foreground">Tarefas do Projeto</h2>
                <Link to={`/admin/kanban/${project.id}`}>
                  <Button variant="outline" size="sm">
                    <ExternalLink className="size-3.5" />
                    Ver no Board
                  </Button>
                </Link>
              </div>

              <div className="mt-4 divide-y divide-border">
                {MOCK_TASKS.map(task => {
                  const badge = taskStatusBadge(task.status)
                  return (
                    <div key={task.id} className="flex items-center gap-4 py-3.5">
                      <span className={cn('size-2 shrink-0 rounded-full', priorityDot(task.priority))} />
                      <div className="min-w-0 flex-1">
                        <p className={cn(
                          'text-sm font-medium text-foreground',
                          task.status === 'done' && 'line-through opacity-60'
                        )}>
                          {task.title}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Responsável: {getUserName(task.assignee_id)}
                        </p>
                      </div>
                      <Badge variant="secondary" className={cn(badge.cls)}>
                        {badge.label}
                      </Badge>
                      {task.status === 'done' ? (
                        <CheckCircle2 className="size-4 shrink-0 text-emerald-500" />
                      ) : task.status === 'in_progress' ? (
                        <Clock className="size-4 shrink-0 text-primary" />
                      ) : (
                        <Package className="size-4 shrink-0 text-muted-foreground" />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </TabsContent>

          {/* Entregas */}
          <TabsContent value="deliverables" className="mt-0 space-y-4">
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <h2 className="font-heading text-lg font-semibold text-foreground">Entregas</h2>

              <div className="mt-4 space-y-3">
                {MOCK_PROJECT_DELIVERABLES.map(d => {
                  const badge = deliverableStatusBadge(d.status)
                  return (
                    <div
                      key={d.id}
                      className="flex flex-col gap-3 rounded-lg border border-border bg-secondary p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-medium text-foreground">{d.name}</p>
                          <Badge variant="secondary" className={cn(badge.cls)}>
                            {badge.label}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">{d.description}</p>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Calendar className="size-3.5" />
                        <span>{format(new Date(`${d.due_date}T12:00:00`), 'dd/MM/yyyy')}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </TabsContent>

          {/* Arquivos */}
          <TabsContent value="files" className="mt-0 space-y-4">
            <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
              <h2 className="font-heading text-lg font-semibold text-foreground">Arquivos</h2>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {MOCK_FILES.map(f => (
                  <div
                    key={f.id}
                    className="group flex items-center gap-3 rounded-lg border border-border bg-secondary p-4 transition-colors hover:border-primary/25"
                  >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-card">
                      {fileIcon(f.type)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{f.name}</p>
                      <p className="text-xs text-muted-foreground">{f.size} · {f.updated}</p>
                    </div>
                    <button className="shrink-0 rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground group-hover:opacity-100">
                      <Download className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
