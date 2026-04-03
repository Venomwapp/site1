import { useState } from 'react'
import { formatDistanceToNow, subMinutes, subHours, subDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Bell, CheckCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface Notification {
  id: string
  initials: string
  message: string
  timestamp: Date
  read: boolean
}

const now = new Date()

const INITIAL_NOTIFICATIONS: Notification[] = [
  { id: '1', initials: 'LA', message: 'Lucas Andrade comentou na tarefa "Design System"', timestamp: subMinutes(now, 12), read: false },
  { id: '2', initials: 'MC', message: 'Mariana Costa enviou uma entrega para revisão em "App Mobile Vertigo"', timestamp: subMinutes(now, 35), read: false },
  { id: '3', initials: 'RS', message: 'Rafael Souza moveu "Checkout v2" para Em Revisão', timestamp: subHours(now, 1), read: false },
  { id: '4', initials: 'CL', message: 'Camila Lima adicionou você como membro em "Dashboard Analytics Flow"', timestamp: subHours(now, 3), read: true },
  { id: '5', initials: 'BF', message: 'Bruno Ferreira completou a tarefa "Configurar CI/CD pipeline"', timestamp: subHours(now, 8), read: true },
  { id: '6', initials: 'AO', message: 'Ana Oliveira criou um novo projeto "Landing Page Bloom 2.0"', timestamp: subDays(now, 1), read: true },
  { id: '7', initials: 'LA', message: 'Lucas Andrade atualizou o orçamento de "Redesign Portal TechNova"', timestamp: subDays(now, 2), read: true },
  { id: '8', initials: 'MC', message: 'Mariana Costa mencionou você em um comentário', timestamp: subDays(now, 3), read: true },
  { id: '9', initials: 'RS', message: 'Rafael Souza criou um novo lead "Maria Eduarda — FinTech Plus"', timestamp: subDays(now, 4), read: true },
]

function isToday(date: Date): boolean {
  const today = new Date()
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  )
}

export function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS)

  const today = notifications.filter((n) => isToday(n.timestamp))
  const earlier = notifications.filter((n) => !isToday(n.timestamp))
  const hasUnread = notifications.some((n) => !n.read)

  function markAllAsRead() {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }

  function NotificationRow({ n }: { n: Notification }) {
    return (
      <div
        className={`flex items-start gap-3 rounded-xl border p-4 transition-all ${
          n.read
            ? 'border-border bg-card'
            : 'border-primary/20 bg-primary/[0.03]'
        }`}
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10">
          <span className="text-xs font-bold text-primary">{n.initials}</span>
        </div>
        <div className="min-w-0 flex-1">
          <p className={`text-sm ${n.read ? 'text-muted-foreground' : 'font-medium text-foreground'}`}>
            {n.message}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {formatDistanceToNow(n.timestamp, { addSuffix: true, locale: ptBR })}
          </p>
        </div>
        {!n.read && (
          <div className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
        )}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Notificações</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Acompanhe as atualizações da sua equipe.
          </p>
        </div>
        {hasUnread && (
          <Button variant="outline" onClick={markAllAsRead}>
            <CheckCheck className="size-4" />
            Marcar todas como lidas
          </Button>
        )}
      </div>

      {/* Hoje */}
      {today.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Bell className="size-3.5" />
            Hoje
          </h2>
          <div className="space-y-2">
            {today.map((n) => (
              <NotificationRow key={n.id} n={n} />
            ))}
          </div>
        </section>
      )}

      {/* Anteriores */}
      {earlier.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Bell className="size-3.5" />
            Anteriores
          </h2>
          <div className="space-y-2">
            {earlier.map((n) => (
              <NotificationRow key={n.id} n={n} />
            ))}
          </div>
        </section>
      )}

      {notifications.length === 0 && (
        <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border">
          <p className="text-sm text-muted-foreground">Nenhuma notificação.</p>
        </div>
      )}
    </div>
  )
}
