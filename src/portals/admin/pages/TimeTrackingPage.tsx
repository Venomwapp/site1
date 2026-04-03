import { useMemo } from 'react'
import { format, subDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Clock, TrendingUp, FolderKanban } from 'lucide-react'
import { MOCK_USERS, MOCK_PROJECTS } from '@/lib/mock-data'

const now = new Date()

interface TimeEntry {
  id: string
  userId: string
  projectId: string
  task: string
  hours: number
  date: Date
}

const MOCK_TIME_ENTRIES: TimeEntry[] = [
  { id: '1', userId: MOCK_USERS[0].id, projectId: MOCK_PROJECTS[0].id, task: 'Implementar autenticação OAuth', hours: 4.5, date: subDays(now, 0) },
  { id: '2', userId: MOCK_USERS[1].id, projectId: MOCK_PROJECTS[2].id, task: 'Design da tela de checkout', hours: 3.0, date: subDays(now, 0) },
  { id: '3', userId: MOCK_USERS[2].id, projectId: MOCK_PROJECTS[1].id, task: 'API de notificações push', hours: 6.0, date: subDays(now, 1) },
  { id: '4', userId: MOCK_USERS[3].id, projectId: MOCK_PROJECTS[3].id, task: 'Setup de dashboards BI', hours: 5.0, date: subDays(now, 1) },
  { id: '5', userId: MOCK_USERS[4].id, projectId: MOCK_PROJECTS[4].id, task: 'Migração de endpoints REST', hours: 7.5, date: subDays(now, 2) },
  { id: '6', userId: MOCK_USERS[5].id, projectId: MOCK_PROJECTS[0].id, task: 'Ilustrações para landing page', hours: 2.5, date: subDays(now, 2) },
  { id: '7', userId: MOCK_USERS[0].id, projectId: MOCK_PROJECTS[1].id, task: 'Refatorar módulo de pagamento', hours: 5.5, date: subDays(now, 3) },
  { id: '8', userId: MOCK_USERS[2].id, projectId: MOCK_PROJECTS[3].id, task: 'Testes E2E do dashboard', hours: 3.5, date: subDays(now, 3) },
  { id: '9', userId: MOCK_USERS[1].id, projectId: MOCK_PROJECTS[0].id, task: 'Revisão do Design System', hours: 4.0, date: subDays(now, 4) },
  { id: '10', userId: MOCK_USERS[4].id, projectId: MOCK_PROJECTS[2].id, task: 'Integração PIX gateway', hours: 6.0, date: subDays(now, 4) },
]

function getUserName(userId: string): string {
  return MOCK_USERS.find((u) => u.id === userId)?.full_name ?? 'Usuário'
}

function getProjectName(projectId: string): string {
  return MOCK_PROJECTS.find((p) => p.id === projectId)?.name ?? 'Projeto'
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string
  value: string
  icon: React.ElementType
  color: string
}) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-heading text-3xl font-bold">{value}</p>
        </div>
        <div
          className="flex size-11 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="size-5" style={{ color }} />
        </div>
      </div>
      <div
        className="absolute -bottom-6 -right-6 size-24 rounded-full opacity-[0.04] transition-opacity group-hover:opacity-[0.08]"
        style={{ backgroundColor: color }}
      />
    </div>
  )
}

export function AdminTimeTrackingPage() {
  const stats = useMemo(() => {
    const weekEntries = MOCK_TIME_ENTRIES.filter((e) => {
      const diff = (now.getTime() - e.date.getTime()) / (1000 * 60 * 60 * 24)
      return diff <= 7
    })
    const totalHours = weekEntries.reduce((sum, e) => sum + e.hours, 0)
    const uniqueDays = new Set(weekEntries.map((e) => format(e.date, 'yyyy-MM-dd'))).size
    const dailyAvg = uniqueDays > 0 ? totalHours / uniqueDays : 0

    const projectHours = new Map<string, number>()
    for (const entry of weekEntries) {
      projectHours.set(entry.projectId, (projectHours.get(entry.projectId) ?? 0) + entry.hours)
    }
    let topProject = '—'
    let topHours = 0
    for (const [pid, hours] of projectHours) {
      if (hours > topHours) {
        topHours = hours
        topProject = getProjectName(pid)
      }
    }

    return { totalHours, dailyAvg, topProject }
  }, [])

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold">Time Tracking</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Acompanhamento de horas da equipe por projeto.
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total horas semana"
          value={`${stats.totalHours.toFixed(1)}h`}
          icon={Clock}
          color="#0ea5e9"
        />
        <StatCard
          label="Média diária"
          value={`${stats.dailyAvg.toFixed(1)}h`}
          icon={TrendingUp}
          color="#22d4a0"
        />
        <StatCard
          label="Projeto mais ativo"
          value={stats.topProject}
          icon={FolderKanban}
          color="#818cf8"
        />
      </div>

      {/* Time entries table */}
      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Membro
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Projeto
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Tarefa
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Horas
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Data
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {MOCK_TIME_ENTRIES.map((entry) => {
                const userName = getUserName(entry.userId)
                const initials = userName
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()

                return (
                  <tr
                    key={entry.id}
                    className="transition-colors hover:bg-muted/30"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10">
                          <span className="text-[10px] font-bold text-primary">
                            {initials}
                          </span>
                        </div>
                        <span className="font-medium">{userName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {getProjectName(entry.projectId)}
                    </td>
                    <td className="px-4 py-3">{entry.task}</td>
                    <td className="px-4 py-3 text-right">
                      <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                        {entry.hours}h
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-muted-foreground">
                      {format(entry.date, 'dd MMM', { locale: ptBR })}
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
