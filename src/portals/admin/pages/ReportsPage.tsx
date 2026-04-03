import { useState } from 'react'
import { Download, TrendingUp, FolderCheck, Clock, Target } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MOCK_PROJECTS, MOCK_USERS, MOCK_TRANSACTIONS } from '@/lib/mock-data'

const BRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

const DATE_RANGES = ['7 dias', '30 dias', '90 dias', 'Este ano'] as const

const MONTHLY_REVENUE = [
  { month: 'Out', value: 38000 },
  { month: 'Nov', value: 52000 },
  { month: 'Dez', value: 44000 },
  { month: 'Jan', value: 61000 },
  { month: 'Fev', value: 47850 },
  { month: 'Mar', value: 55200 },
]

const PROJECT_STATUS = [
  { label: 'Em andamento', count: MOCK_PROJECTS.filter(p => p.status === 'em_andamento').length, color: '#6e56cf' },
  { label: 'Concluído', count: MOCK_PROJECTS.filter(p => p.status === 'concluido').length, color: '#3ecf8e' },
  { label: 'Planejamento', count: MOCK_PROJECTS.filter(p => p.status === 'planejamento').length, color: '#f59e0b' },
]

const TEAM_PRODUCTIVITY = MOCK_USERS.map((u, i) => ({
  name: u.full_name,
  hours: [164, 152, 138, 145, 128, 156][i],
  tasks: [23, 18, 21, 16, 19, 14][i],
  projects: [3, 2, 2, 3, 2, 2][i],
}))

function KpiCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
}: {
  label: string
  value: string
  icon: React.ElementType
  color: string
  sub?: string
}) {
  return (
    <div className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-heading text-2xl font-bold">{value}</p>
          {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
        </div>
        <div
          className="flex size-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="size-5" style={{ color }} />
        </div>
      </div>
    </div>
  )
}

export function AdminReportsPage() {
  const [range, setRange] = useState<(typeof DATE_RANGES)[number]>('30 dias')

  const totalRevenue = MOCK_TRANSACTIONS
    .filter(t => t.type === 'income')
    .reduce((s, t) => s + t.amount, 0)

  const completedProjects = MOCK_PROJECTS.filter(p => p.status === 'concluido').length
  const totalHours = TEAM_PRODUCTIVITY.reduce((s, m) => s + m.hours, 0)
  const completionRate = Math.round(
    (MOCK_PROJECTS.filter(p => p.progress === 100).length / MOCK_PROJECTS.length) * 100,
  )

  const maxRevenue = Math.max(...MONTHLY_REVENUE.map(m => m.value))
  const maxStatus = Math.max(...PROJECT_STATUS.map(s => s.count))

  return (
    <div className="mx-auto max-w-[1400px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Relatórios</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Análise de desempenho, receita e produtividade da equipe.
          </p>
        </div>
        <Button variant="outline" className="gap-2">
          <Download className="size-4" />
          Exportar PDF
        </Button>
      </div>

      {/* Date range */}
      <div className="mt-6 flex gap-2">
        {DATE_RANGES.map(r => (
          <button
            key={r}
            onClick={() => setRange(r)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              range === r
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* KPIs */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Receita Total"
          value={BRL.format(totalRevenue)}
          icon={TrendingUp}
          color="#22d4a0"
          sub="Período selecionado"
        />
        <KpiCard
          label="Projetos Entregues"
          value={String(completedProjects)}
          icon={FolderCheck}
          color="#6e56cf"
          sub={`de ${MOCK_PROJECTS.length} projetos`}
        />
        <KpiCard
          label="Horas Trabalhadas"
          value={`${totalHours}h`}
          icon={Clock}
          color="#f59e0b"
          sub="Equipe inteira"
        />
        <KpiCard
          label="Taxa de Conclusão"
          value={`${completionRate}%`}
          icon={Target}
          color="#3ecf8e"
          sub="Projetos concluídos"
        />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Revenue chart */}
        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <h3 className="mb-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Receita Mensal
          </h3>
          <div className="flex items-end gap-3" style={{ height: 200 }}>
            {MONTHLY_REVENUE.map(m => {
              const pct = (m.value / maxRevenue) * 100
              return (
                <div key={m.month} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {(m.value / 1000).toFixed(0)}k
                  </span>
                  <div
                    className="w-full rounded-t-md bg-primary/80 transition-all hover:bg-primary"
                    style={{ height: `${pct}%`, minHeight: 8 }}
                  />
                  <span className="text-[11px] font-medium text-muted-foreground">{m.month}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Projects by status */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Projetos por Status
          </h3>
          <div className="space-y-4">
            {PROJECT_STATUS.map(s => (
              <div key={s.label}>
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-sm font-medium">{s.label}</span>
                  <span className="font-heading text-sm font-bold">{s.count}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${(s.count / maxStatus) * 100}%`,
                      backgroundColor: s.color,
                      minWidth: 8,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 rounded-lg bg-muted/50 p-3">
            <p className="text-xs text-muted-foreground">
              Total: <span className="font-semibold text-foreground">{MOCK_PROJECTS.length} projetos</span>
            </p>
          </div>
        </div>
      </div>

      {/* Team productivity table */}
      <div className="mt-6 rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Produtividade da Equipe
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="pb-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Membro
                </th>
                <th className="pb-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Horas
                </th>
                <th className="pb-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Tarefas
                </th>
                <th className="pb-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Projetos
                </th>
                <th className="hidden pb-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">
                  Produtividade
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {TEAM_PRODUCTIVITY.map(m => {
                const efficiency = Math.round((m.tasks / m.hours) * 100)
                return (
                  <tr key={m.name} className="transition-colors hover:bg-muted/20">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                          {m.name.split(' ').map(w => w[0]).join('')}
                        </div>
                        <span className="text-sm font-medium">{m.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-right">
                      <span className="text-sm text-muted-foreground">{m.hours}h</span>
                    </td>
                    <td className="py-3 text-right">
                      <span className="font-heading text-sm font-bold">{m.tasks}</span>
                    </td>
                    <td className="py-3 text-right">
                      <span className="text-sm text-muted-foreground">{m.projects}</span>
                    </td>
                    <td className="hidden py-3 sm:table-cell">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-2 w-16 overflow-hidden rounded-full bg-muted">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${Math.min(efficiency, 100)}%` }}
                          />
                        </div>
                        <span className="w-8 text-right text-xs font-semibold text-muted-foreground">
                          {efficiency}%
                        </span>
                      </div>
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
