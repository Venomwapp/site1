import { format, subDays, addDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Bug, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { MOCK_USERS } from '@/lib/mock-data'

const now = new Date()

type Severity = 'critical' | 'high' | 'medium' | 'low'
type BugStatus = 'open' | 'in_progress' | 'resolved' | 'closed'

const SEVERITY_CONFIG: Record<Severity, { label: string; className: string }> = {
  critical: { label: 'Crítico', className: 'bg-red-500/15 text-red-400' },
  high: { label: 'Alto', className: 'bg-orange-500/15 text-orange-400' },
  medium: { label: 'Médio', className: 'bg-yellow-500/15 text-yellow-400' },
  low: { label: 'Baixo', className: 'bg-blue-500/15 text-blue-400' },
}

const STATUS_CONFIG: Record<BugStatus, { label: string; className: string }> = {
  open: { label: 'Aberto', className: 'bg-red-500/15 text-red-400' },
  in_progress: { label: 'Em progresso', className: 'bg-blue-500/15 text-blue-400' },
  resolved: { label: 'Resolvido', className: 'bg-emerald-500/15 text-emerald-400' },
  closed: { label: 'Fechado', className: 'bg-gray-500/15 text-gray-400' },
}

interface BugReport {
  id: string
  code: string
  title: string
  project: string
  severity: Severity
  status: BugStatus
  assigneeId: string
  date: string
}

const MOCK_BUGS: BugReport[] = [
  { id: '1', code: 'BUG-001', title: 'Login falha com Google OAuth em Safari', project: 'Redesign Portal TechNova', severity: 'critical', status: 'open', assigneeId: '00000000-0000-0000-0000-000000000001', date: format(subDays(now, 1), 'yyyy-MM-dd') },
  { id: '2', code: 'BUG-002', title: 'Carrinho não atualiza quantidade', project: 'E-commerce Bloom', severity: 'high', status: 'in_progress', assigneeId: '00000000-0000-0000-0000-000000000003', date: format(subDays(now, 2), 'yyyy-MM-dd') },
  { id: '3', code: 'BUG-003', title: 'Tela de checkout quebra no mobile', project: 'E-commerce Bloom', severity: 'critical', status: 'in_progress', assigneeId: '00000000-0000-0000-0000-000000000005', date: format(subDays(now, 3), 'yyyy-MM-dd') },
  { id: '4', code: 'BUG-004', title: 'Gráfico de barras não renderiza com dados vazios', project: 'Dashboard Analytics Flow', severity: 'medium', status: 'open', assigneeId: '00000000-0000-0000-0000-000000000004', date: format(subDays(now, 4), 'yyyy-MM-dd') },
  { id: '5', code: 'BUG-005', title: 'Notificações push duplicadas no Android', project: 'App Mobile Vertigo', severity: 'high', status: 'resolved', assigneeId: '00000000-0000-0000-0000-000000000002', date: format(subDays(now, 7), 'yyyy-MM-dd') },
  { id: '6', code: 'BUG-006', title: 'Endpoint /users retorna 500 com filtro de data', project: 'API CoreBridge v2', severity: 'medium', status: 'resolved', assigneeId: '00000000-0000-0000-0000-000000000006', date: format(subDays(now, 10), 'yyyy-MM-dd') },
  { id: '7', code: 'BUG-007', title: 'CSS overflow no modal de confirmação', project: 'Redesign Portal TechNova', severity: 'low', status: 'closed', assigneeId: '00000000-0000-0000-0000-000000000002', date: format(subDays(now, 14), 'yyyy-MM-dd') },
  { id: '8', code: 'BUG-008', title: 'Upload de imagem maior que 5MB trava', project: 'E-commerce Bloom', severity: 'medium', status: 'open', assigneeId: '00000000-0000-0000-0000-000000000001', date: format(subDays(now, 1), 'yyyy-MM-dd') },
]

function getUserName(userId: string): string {
  return MOCK_USERS.find((u) => u.id === userId)?.full_name ?? 'Não atribuído'
}

function getUserInitials(userId: string): string {
  const name = getUserName(userId)
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function AdminBugsPage() {
  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Bug Reports</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {MOCK_BUGS.length} bugs reportados
          </p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
          <Plus className="size-4" />
          Reportar Bug
        </button>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Título
                </th>
                <th className="hidden px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground md:table-cell">
                  Projeto
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Severidade
                </th>
                <th className="px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Status
                </th>
                <th className="hidden px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground lg:table-cell">
                  Responsável
                </th>
                <th className="hidden px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">
                  Data
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MOCK_BUGS.map((bug) => {
                const sevCfg = SEVERITY_CONFIG[bug.severity]
                const statusCfg = STATUS_CONFIG[bug.status]

                return (
                  <tr
                    key={bug.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                        <Bug className="size-3.5" />
                        {bug.code}
                      </span>
                    </td>
                    <td className="max-w-[240px] px-4 py-3">
                      <span className="truncate text-sm font-medium">{bug.title}</span>
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <span className="text-xs text-muted-foreground">{bug.project}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`border-0 text-[10px] ${sevCfg.className}`}>
                        {sevCfg.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`border-0 text-[10px] ${statusCfg.className}`}>
                        {statusCfg.label}
                      </Badge>
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      <div className="flex items-center gap-2">
                        <Avatar className="size-6">
                          <AvatarFallback className="bg-primary/15 text-[9px] font-semibold text-primary">
                            {getUserInitials(bug.assigneeId)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-xs text-muted-foreground">
                          {getUserName(bug.assigneeId)}
                        </span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(bug.date), 'dd MMM yyyy', { locale: ptBR })}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
