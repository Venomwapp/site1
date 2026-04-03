import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Columns3,
  GanttChart,
  Calendar,
  Target,
  Users,
  DollarSign,
  Receipt,
  Clock,
  FileText,
  MessageSquare,
  KeyRound,
  Bug,
  BarChart3,
  PenTool,
  type LucideIcon,
} from 'lucide-react'

export interface ModuleDefinition {
  key: string
  label: string
  icon: LucideIcon
}

export interface ActionDefinition {
  key: string
  label: string
}

export const MODULES: ModuleDefinition[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'projects', label: 'Projetos', icon: FolderKanban },
  { key: 'tasks', label: 'Tarefas', icon: CheckSquare },
  { key: 'kanban', label: 'Kanban', icon: Columns3 },
  { key: 'timeline', label: 'Timeline', icon: GanttChart },
  { key: 'calendar', label: 'Calendário', icon: Calendar },
  { key: 'leads', label: 'Leads / CRM', icon: Target },
  { key: 'partners', label: 'Parceiros', icon: Users },
  { key: 'financeiro', label: 'Financeiro', icon: DollarSign },
  { key: 'invoices', label: 'Faturas', icon: Receipt },
  { key: 'time_tracking', label: 'Time Tracking', icon: Clock },
  { key: 'documents', label: 'Documentos', icon: FileText },
  { key: 'chat', label: 'Chat', icon: MessageSquare },
  { key: 'passwords', label: 'Senhas', icon: KeyRound },
  { key: 'bugs', label: 'Bugs', icon: Bug },
  { key: 'reports', label: 'Relatórios', icon: BarChart3 },
  { key: 'blog', label: 'Blog', icon: PenTool },
]

export const ACTIONS: ActionDefinition[] = [
  { key: 'can_create_project', label: 'Criar projetos' },
  { key: 'can_delete_project', label: 'Deletar projetos' },
  { key: 'can_manage_team', label: 'Gerenciar equipe' },
  { key: 'can_manage_roles', label: 'Gerenciar roles' },
  { key: 'can_view_financial', label: 'Ver financeiro' },
  { key: 'can_export_data', label: 'Exportar dados' },
  { key: 'can_approve_delivery', label: 'Aprovar entregas' },
  { key: 'can_delete_task', label: 'Deletar tarefas' },
  { key: 'can_invite_member', label: 'Convidar membros' },
]

export interface RolePermissions {
  modules: Record<string, boolean>
  actions: Record<string, boolean>
}

export function buildEmptyPermissions(): RolePermissions {
  return {
    modules: Object.fromEntries(MODULES.map((m) => [m.key, false])),
    actions: Object.fromEntries(ACTIONS.map((a) => [a.key, false])),
  }
}

export function parsePermissions(raw: unknown): RolePermissions {
  const empty = buildEmptyPermissions()
  if (!raw || typeof raw !== 'object') return empty

  const obj = raw as Record<string, unknown>
  const modules = typeof obj.modules === 'object' && obj.modules
    ? { ...empty.modules, ...(obj.modules as Record<string, boolean>) }
    : empty.modules
  const actions = typeof obj.actions === 'object' && obj.actions
    ? { ...empty.actions, ...(obj.actions as Record<string, boolean>) }
    : empty.actions

  return { modules, actions }
}
