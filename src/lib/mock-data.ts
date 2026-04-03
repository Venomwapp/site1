import { subDays, subHours, subMinutes, addDays, format, startOfMonth } from 'date-fns'

const now = new Date()
const uid = (i: number) => `00000000-0000-0000-0000-00000000000${i}`

export const MOCK_USERS = [
  { id: uid(1), full_name: 'Lucas Andrade', email: 'lucas@venomw.com', avatar_url: null },
  { id: uid(2), full_name: 'Mariana Costa', email: 'mariana@venomw.com', avatar_url: null },
  { id: uid(3), full_name: 'Rafael Souza', email: 'rafael@venomw.com', avatar_url: null },
  { id: uid(4), full_name: 'Camila Lima', email: 'camila@venomw.com', avatar_url: null },
  { id: uid(5), full_name: 'Bruno Ferreira', email: 'bruno@venomw.com', avatar_url: null },
  { id: uid(6), full_name: 'Ana Oliveira', email: 'ana@venomw.com', avatar_url: null },
]

export const MOCK_PARTNERS = [
  { id: uid(1), name: 'TechNova Ltda', email: 'contato@technova.com.br', phone: '(11) 99876-5432' },
  { id: uid(2), name: 'Vertigo Digital', email: 'hello@vertigo.digital', phone: '(21) 98765-4321' },
  { id: uid(3), name: 'Agência Bloom', email: 'projetos@bloom.ag', phone: '(31) 97654-3210' },
  { id: uid(4), name: 'Startup Flow', email: 'ceo@startupflow.io', phone: '(41) 96543-2109' },
  { id: uid(5), name: 'CoreBridge Systems', email: 'ops@corebridge.com', phone: '(51) 95432-1098' },
]

export const MOCK_PROJECTS = [
  {
    id: uid(1), name: 'Redesign Portal TechNova', status: 'em_andamento',
    description: 'Redesign completo do portal do cliente com nova identidade visual',
    partner_id: uid(1), budget: 85000, progress: 72,
    start_date: format(subDays(now, 45), 'yyyy-MM-dd'),
    deadline: format(addDays(now, 15), 'yyyy-MM-dd'),
    created_at: subDays(now, 45).toISOString(),
    partner: { name: 'TechNova Ltda' },
    members: [{ user_id: uid(1) }, { user_id: uid(2) }, { user_id: uid(4) }],
  },
  {
    id: uid(2), name: 'App Mobile Vertigo', status: 'em_andamento',
    description: 'Aplicativo mobile para gestão de entregas',
    partner_id: uid(2), budget: 120000, progress: 45,
    start_date: format(subDays(now, 30), 'yyyy-MM-dd'),
    deadline: format(addDays(now, 40), 'yyyy-MM-dd'),
    created_at: subDays(now, 30).toISOString(),
    partner: { name: 'Vertigo Digital' },
    members: [{ user_id: uid(1) }, { user_id: uid(3) }, { user_id: uid(5) }],
  },
  {
    id: uid(3), name: 'E-commerce Bloom', status: 'em_andamento',
    description: 'Plataforma e-commerce com checkout personalizado',
    partner_id: uid(3), budget: 95000, progress: 88,
    start_date: format(subDays(now, 60), 'yyyy-MM-dd'),
    deadline: format(addDays(now, 5), 'yyyy-MM-dd'),
    created_at: subDays(now, 60).toISOString(),
    partner: { name: 'Agência Bloom' },
    members: [{ user_id: uid(2) }, { user_id: uid(6) }],
  },
  {
    id: uid(4), name: 'Dashboard Analytics Flow', status: 'em_andamento',
    description: 'Painel de analytics com BI integrado',
    partner_id: uid(4), budget: 68000, progress: 30,
    start_date: format(subDays(now, 15), 'yyyy-MM-dd'),
    deadline: format(addDays(now, 55), 'yyyy-MM-dd'),
    created_at: subDays(now, 15).toISOString(),
    partner: { name: 'Startup Flow' },
    members: [{ user_id: uid(3) }, { user_id: uid(4) }, { user_id: uid(5) }],
  },
  {
    id: uid(5), name: 'API CoreBridge v2', status: 'em_andamento',
    description: 'Migração e refatoração da API REST para GraphQL',
    partner_id: uid(5), budget: 55000, progress: 60,
    start_date: format(subDays(now, 25), 'yyyy-MM-dd'),
    deadline: format(addDays(now, 25), 'yyyy-MM-dd'),
    created_at: subDays(now, 25).toISOString(),
    partner: { name: 'CoreBridge Systems' },
    members: [{ user_id: uid(1) }, { user_id: uid(6) }],
  },
  {
    id: uid(6), name: 'Landing Page Bloom 2.0', status: 'concluido',
    description: 'Nova landing page com animações e A/B testing',
    partner_id: uid(3), budget: 15000, progress: 100,
    start_date: format(subDays(now, 40), 'yyyy-MM-dd'),
    deadline: format(subDays(now, 5), 'yyyy-MM-dd'),
    created_at: subDays(now, 40).toISOString(),
    partner: { name: 'Agência Bloom' },
    members: [{ user_id: uid(2) }],
  },
  {
    id: uid(7), name: 'Sistema CRM TechNova', status: 'planejamento',
    description: 'CRM customizado com automações de vendas',
    partner_id: uid(1), budget: 140000, progress: 0,
    start_date: format(addDays(now, 10), 'yyyy-MM-dd'),
    deadline: format(addDays(now, 90), 'yyyy-MM-dd'),
    created_at: subDays(now, 3).toISOString(),
    partner: { name: 'TechNova Ltda' },
    members: [],
  },
]

export const MOCK_DASHBOARD_STATS = {
  activeProjects: 5,
  monthlyRevenue: 47850,
  newLeads: 12,
  overdueTasks: 4,
}

export const MOCK_DELIVERABLES = [
  {
    id: uid(1), project_id: uid(1), name: 'Design System', status: 'in_review',
    description: 'Componentes UI padronizados', due_date: format(addDays(now, 2), 'yyyy-MM-dd'),
    created_at: subDays(now, 10).toISOString(), partner_visible: true,
    project: { name: 'Redesign Portal TechNova', partner_id: uid(1) },
  },
  {
    id: uid(2), project_id: uid(2), name: 'Tela de Login', status: 'in_review',
    description: 'Autenticação com biometria', due_date: format(addDays(now, 3), 'yyyy-MM-dd'),
    created_at: subDays(now, 5).toISOString(), partner_visible: true,
    project: { name: 'App Mobile Vertigo', partner_id: uid(2) },
  },
  {
    id: uid(3), project_id: uid(3), name: 'Checkout v2', status: 'in_review',
    description: 'Novo fluxo de checkout com PIX', due_date: format(subDays(now, 1), 'yyyy-MM-dd'),
    created_at: subDays(now, 8).toISOString(), partner_visible: true,
    project: { name: 'E-commerce Bloom', partner_id: uid(3) },
  },
]

export const MOCK_ACTIVITY: Array<{
  id: string; action: string; user_id: string; task_id: string
  created_at: string; task: { title: string } | null
}> = [
  { id: uid(1), action: 'completed', user_id: uid(1), task_id: uid(1), created_at: subMinutes(now, 15).toISOString(), task: { title: 'Implementar autenticação OAuth' } },
  { id: uid(2), action: 'created', user_id: uid(2), task_id: uid(2), created_at: subMinutes(now, 45).toISOString(), task: { title: 'Design da tela de onboarding' } },
  { id: uid(3), action: 'moved', user_id: uid(3), task_id: uid(3), created_at: subHours(now, 2).toISOString(), task: { title: 'Corrigir bug no carrinho' } },
  { id: uid(4), action: 'assigned', user_id: uid(4), task_id: uid(4), created_at: subHours(now, 3).toISOString(), task: { title: 'Refatorar módulo de pagamento' } },
  { id: uid(5), action: 'commented', user_id: uid(5), task_id: uid(5), created_at: subHours(now, 5).toISOString(), task: { title: 'Testes E2E do dashboard' } },
  { id: uid(6), action: 'completed', user_id: uid(6), task_id: uid(6), created_at: subHours(now, 8).toISOString(), task: { title: 'Configurar CI/CD pipeline' } },
  { id: uid(7), action: 'created', user_id: uid(1), task_id: uid(7), created_at: subHours(now, 10).toISOString(), task: { title: 'Criar componente de gráficos' } },
  { id: uid(8), action: 'moved', user_id: uid(2), task_id: uid(8), created_at: subHours(now, 12).toISOString(), task: { title: 'Integração com gateway de pagamento' } },
]

export const MOCK_LEAD_STAGES = [
  { id: uid(1), name: 'Novo', position: 0, color: '#6e56cf', workspace_id: uid(1), created_at: now.toISOString() },
  { id: uid(2), name: 'Qualificado', position: 1, color: '#c8e64c', workspace_id: uid(1), created_at: now.toISOString() },
  { id: uid(3), name: 'Proposta', position: 2, color: '#f59e0b', workspace_id: uid(1), created_at: now.toISOString() },
  { id: uid(4), name: 'Negociação', position: 3, color: '#3ecf8e', workspace_id: uid(1), created_at: now.toISOString() },
  { id: uid(5), name: 'Fechado', position: 4, color: '#e54d2e', workspace_id: uid(1), created_at: now.toISOString() },
]

export const MOCK_LEADS = [
  { id: uid(1), name: 'Maria Eduarda', company: 'FinTech Plus', email: 'maria@fintechplus.com', score: 85, stage_id: uid(1), position: 0, created_at: subDays(now, 2).toISOString(), stage: MOCK_LEAD_STAGES[0] },
  { id: uid(2), name: 'João Pedro', company: 'EduCorp', email: 'joao@educorp.com', score: 72, stage_id: uid(2), position: 0, created_at: subDays(now, 5).toISOString(), stage: MOCK_LEAD_STAGES[1] },
  { id: uid(3), name: 'Fernanda Silva', company: 'GreenTech', email: 'fernanda@greentech.io', score: 90, stage_id: uid(2), position: 1, created_at: subDays(now, 3).toISOString(), stage: MOCK_LEAD_STAGES[1] },
  { id: uid(4), name: 'Carlos Mendes', company: 'LogiMove', email: 'carlos@logimove.com.br', score: 65, stage_id: uid(3), position: 0, created_at: subDays(now, 8).toISOString(), stage: MOCK_LEAD_STAGES[2] },
  { id: uid(5), name: 'Beatriz Rocha', company: 'HealthApp', email: 'beatriz@healthapp.co', score: 95, stage_id: uid(3), position: 1, created_at: subDays(now, 1).toISOString(), stage: MOCK_LEAD_STAGES[2] },
  { id: uid(6), name: 'Thiago Nunes', company: 'DataWave', email: 'thiago@datawave.ai', score: 78, stage_id: uid(4), position: 0, created_at: subDays(now, 12).toISOString(), stage: MOCK_LEAD_STAGES[3] },
  { id: uid(7), name: 'Larissa Almeida', company: 'CloudBase', email: 'larissa@cloudbase.dev', score: 88, stage_id: uid(1), position: 1, created_at: subDays(now, 1).toISOString(), stage: MOCK_LEAD_STAGES[0] },
  { id: uid(8), name: 'Gabriel Santos', company: 'RetailPro', email: 'gabriel@retailpro.com', score: 55, stage_id: uid(5), position: 0, created_at: subDays(now, 20).toISOString(), stage: MOCK_LEAD_STAGES[4] },
]

export const MOCK_TRANSACTIONS = [
  { id: uid(1), type: 'income', amount: 25000, description: 'Pagamento parcela 2 - TechNova', date: format(subDays(now, 2), 'yyyy-MM-dd'), project_id: uid(1), category: { name: 'Projeto', color: '#c8e64c' }, created_at: subDays(now, 2).toISOString() },
  { id: uid(2), type: 'income', amount: 15000, description: 'Pagamento inicial - Startup Flow', date: format(subDays(now, 5), 'yyyy-MM-dd'), project_id: uid(4), category: { name: 'Projeto', color: '#c8e64c' }, created_at: subDays(now, 5).toISOString() },
  { id: uid(3), type: 'expense', amount: 4500, description: 'Licenças de software (Figma, GitHub)', date: format(subDays(now, 3), 'yyyy-MM-dd'), project_id: null, category: { name: 'Software', color: '#6e56cf' }, created_at: subDays(now, 3).toISOString() },
  { id: uid(4), type: 'expense', amount: 2800, description: 'Servidor AWS - Março', date: format(subDays(now, 1), 'yyyy-MM-dd'), project_id: null, category: { name: 'Infraestrutura', color: '#e54d2e' }, created_at: subDays(now, 1).toISOString() },
  { id: uid(5), type: 'income', amount: 7850, description: 'Consultoria pontual - Bloom', date: format(subDays(now, 7), 'yyyy-MM-dd'), project_id: uid(3), category: { name: 'Consultoria', color: '#3ecf8e' }, created_at: subDays(now, 7).toISOString() },
  { id: uid(6), type: 'expense', amount: 1200, description: 'Coworking - Março', date: format(startOfMonth(now), 'yyyy-MM-dd'), project_id: null, category: { name: 'Escritório', color: '#f59e0b' }, created_at: startOfMonth(now).toISOString() },
  { id: uid(7), type: 'income', amount: 35000, description: 'Pagamento milestone 3 - Vertigo', date: format(subDays(now, 10), 'yyyy-MM-dd'), project_id: uid(2), category: { name: 'Projeto', color: '#c8e64c' }, created_at: subDays(now, 10).toISOString() },
  { id: uid(8), type: 'expense', amount: 950, description: 'Domínios e SSL', date: format(subDays(now, 15), 'yyyy-MM-dd'), project_id: null, category: { name: 'Infraestrutura', color: '#e54d2e' }, created_at: subDays(now, 15).toISOString() },
]

export const MOCK_MEMBERS = [
  { id: uid(1), user_id: uid(1), workspace_id: uid(1), portal_type: 'admin', status: 'active', role_id: uid(1), created_at: subDays(now, 90).toISOString(), last_seen_at: subMinutes(now, 5).toISOString(), profile: MOCK_USERS[0], role: { id: uid(1), name: 'Administrador', color: '#c8e64c', portal_type: 'admin', is_system: true } },
  { id: uid(2), user_id: uid(2), workspace_id: uid(1), portal_type: 'member', status: 'active', role_id: uid(2), created_at: subDays(now, 60).toISOString(), last_seen_at: subMinutes(now, 30).toISOString(), profile: MOCK_USERS[1], role: { id: uid(2), name: 'Designer Senior', color: '#6e56cf', portal_type: 'member', is_system: false } },
  { id: uid(3), user_id: uid(3), workspace_id: uid(1), portal_type: 'member', status: 'active', role_id: uid(3), created_at: subDays(now, 45).toISOString(), last_seen_at: subHours(now, 2).toISOString(), profile: MOCK_USERS[2], role: { id: uid(3), name: 'Dev Full-Stack', color: '#3ecf8e', portal_type: 'member', is_system: false } },
  { id: uid(4), user_id: uid(4), workspace_id: uid(1), portal_type: 'member', status: 'active', role_id: uid(4), created_at: subDays(now, 30).toISOString(), last_seen_at: subHours(now, 1).toISOString(), profile: MOCK_USERS[3], role: { id: uid(4), name: 'PM', color: '#f59e0b', portal_type: 'member', is_system: false } },
  { id: uid(5), user_id: uid(5), workspace_id: uid(1), portal_type: 'member', status: 'active', role_id: uid(3), created_at: subDays(now, 20).toISOString(), last_seen_at: subDays(now, 1).toISOString(), profile: MOCK_USERS[4], role: { id: uid(3), name: 'Dev Full-Stack', color: '#3ecf8e', portal_type: 'member', is_system: false } },
  { id: uid(6), user_id: uid(6), workspace_id: uid(1), portal_type: 'member', status: 'active', role_id: uid(2), created_at: subDays(now, 10).toISOString(), last_seen_at: subHours(now, 4).toISOString(), profile: MOCK_USERS[5], role: { id: uid(2), name: 'Designer Senior', color: '#6e56cf', portal_type: 'member', is_system: false } },
]

export function getUserName(userId: string): string {
  return MOCK_USERS.find(u => u.id === userId)?.full_name ?? 'Usuário'
}

export function getUserInitials(userId: string): string {
  const name = getUserName(userId)
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}
