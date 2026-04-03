import type { LucideIcon } from 'lucide-react'
import {
  LayoutDashboard,
  FolderKanban,
  Columns3,
  GanttChart,
  Calendar,
  Target,
  Users,
  DollarSign,
  BarChart3,
  UserCog,
  Clock,
  FileText,
  MessageSquare,
  KeyRound,
  Bug,
  Bell,
  Settings,
  Package,
  CreditCard,
  ListTodo,
} from 'lucide-react'

export interface NavItem {
  label: string
  icon: LucideIcon
  href: string
  module?: string
}

export interface NavGroup {
  label?: string
  items: NavItem[]
}

export const adminNavGroups: NavGroup[] = [
  {
    label: 'Gestão',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
      { label: 'Projetos', icon: FolderKanban, href: '/admin/projects' },
      { label: 'Kanban', icon: Columns3, href: '/admin/kanban', module: 'kanban' },
      { label: 'Timeline', icon: GanttChart, href: '/admin/timeline' },
      { label: 'Calendário', icon: Calendar, href: '/admin/calendar' },
      { label: 'Leads/CRM', icon: Target, href: '/admin/leads' },
      { label: 'Parceiros', icon: Users, href: '/admin/partners' },
      { label: 'Financeiro', icon: DollarSign, href: '/admin/financeiro' },
      { label: 'Relatórios', icon: BarChart3, href: '/admin/reports' },
    ],
  },
  {
    label: 'Ferramentas',
    items: [
      { label: 'Equipe', icon: UserCog, href: '/admin/team' },
      { label: 'Time Tracking', icon: Clock, href: '/admin/time-tracking' },
      { label: 'Documentos', icon: FileText, href: '/admin/documents' },
      { label: 'Chat', icon: MessageSquare, href: '/admin/chat' },
      { label: 'Senhas', icon: KeyRound, href: '/admin/passwords' },
      { label: 'Bugs', icon: Bug, href: '/admin/bugs' },
    ],
  },
  {
    label: 'Sistema',
    items: [
      { label: 'Notificações', icon: Bell, href: '/admin/notifications' },
      { label: 'Configurações', icon: Settings, href: '/admin/settings' },
    ],
  },
]

export const teamNavGroups: NavGroup[] = [
  {
    label: 'Gestão',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, href: '/app/dashboard', module: 'dashboard' },
      { label: 'Projetos', icon: FolderKanban, href: '/app/projects', module: 'projects' },
      { label: 'Kanban', icon: Columns3, href: '/app/kanban', module: 'kanban' },
      { label: 'Tarefas', icon: ListTodo, href: '/app/tasks', module: 'tasks' },
      { label: 'Calendário', icon: Calendar, href: '/app/calendar', module: 'calendar' },
    ],
  },
  {
    label: 'Ferramentas',
    items: [
      { label: 'Time Tracking', icon: Clock, href: '/app/time-tracking', module: 'time-tracking' },
      { label: 'Chat', icon: MessageSquare, href: '/app/chat', module: 'chat' },
      { label: 'Documentos', icon: FileText, href: '/app/documents', module: 'documents' },
      { label: 'Bugs', icon: Bug, href: '/app/bugs', module: 'bugs' },
    ],
  },
  {
    label: 'Sistema',
    items: [
      { label: 'Notificações', icon: Bell, href: '/app/notifications' },
      { label: 'Configurações', icon: Settings, href: '/app/settings' },
    ],
  },
]

export const partnerNavItems: NavItem[] = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/partner/dashboard' },
  { label: 'Entregas', icon: Package, href: '/partner/deliverables' },
  { label: 'Documentos', icon: FileText, href: '/partner/documents' },
  { label: 'Pagamentos', icon: CreditCard, href: '/partner/payments' },
  { label: 'Chat', icon: MessageSquare, href: '/partner/chat' },
  { label: 'Configurações', icon: Settings, href: '/partner/settings' },
]
