import { useState, useMemo } from 'react'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  isSameDay,
  addDays,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  FolderKanban,
  Users,
  Video,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { MOCK_PROJECTS } from '@/lib/mock-data'

const now = new Date()

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

interface CalendarEvent {
  id: string
  title: string
  date: Date
  type: 'deadline' | 'meeting' | 'review'
  color: string
  time?: string
  project?: string
}

function buildEvents(): CalendarEvent[] {
  const events: CalendarEvent[] = []

  MOCK_PROJECTS.forEach((p, i) => {
    if (p.deadline) {
      events.push({
        id: `deadline-${p.id}`,
        title: `Deadline: ${p.name}`,
        date: new Date(p.deadline),
        type: 'deadline',
        color: '#ef4444',
        project: p.name,
      })
    }
  })

  events.push(
    {
      id: 'meeting-1',
      title: 'Daily Standup',
      date: addDays(now, 1),
      type: 'meeting',
      color: '#818cf8',
      time: '09:30',
    },
    {
      id: 'meeting-2',
      title: 'Sprint Planning',
      date: addDays(now, 3),
      type: 'meeting',
      color: '#818cf8',
      time: '14:00',
    },
    {
      id: 'meeting-3',
      title: 'Review com TechNova',
      date: addDays(now, 5),
      type: 'review',
      color: '#22d4a0',
      time: '10:00',
      project: 'Redesign Portal TechNova',
    },
    {
      id: 'meeting-4',
      title: 'Retrospectiva do Sprint',
      date: addDays(now, 7),
      type: 'meeting',
      color: '#818cf8',
      time: '16:00',
    },
    {
      id: 'meeting-5',
      title: 'Demo para Vertigo',
      date: addDays(now, 10),
      type: 'review',
      color: '#22d4a0',
      time: '11:00',
      project: 'App Mobile Vertigo',
    },
  )

  return events
}

const ALL_EVENTS = buildEvents()

const EVENT_TYPE_ICON: Record<string, React.ElementType> = {
  deadline: FolderKanban,
  meeting: Video,
  review: Users,
}

export function AdminCalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(now)

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd })

  const startPad = getDay(monthStart)

  const eventsThisMonth = useMemo(
    () => ALL_EVENTS.filter((e) => isSameMonth(e.date, currentMonth)),
    [currentMonth],
  )

  const eventsByDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    for (const ev of eventsThisMonth) {
      const key = format(ev.date, 'yyyy-MM-dd')
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(ev)
    }
    return map
  }, [eventsThisMonth])

  const upcomingEvents = useMemo(
    () =>
      ALL_EVENTS
        .filter((e) => e.date >= now)
        .sort((a, b) => a.date.getTime() - b.date.getTime())
        .slice(0, 5),
    [],
  )

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-2xl font-bold">Calendário</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Deadlines, reuniões e eventos do time.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Calendar grid */}
        <div className="rounded-xl border border-border bg-card p-4">
          {/* Month navigation */}
          <div className="mb-4 flex items-center justify-between">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="flex size-9 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted"
            >
              <ChevronLeft className="size-4" />
            </button>
            <h2 className="font-heading text-lg font-semibold capitalize">
              {format(currentMonth, 'MMMM yyyy', { locale: ptBR })}
            </h2>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="flex size-9 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 gap-1">
            {WEEKDAYS.map((d) => (
              <div
                key={d}
                className="pb-2 text-center text-[11px] font-semibold uppercase tracking-wider text-muted-foreground"
              >
                {d}
              </div>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: startPad }).map((_, i) => (
              <div key={`pad-${i}`} className="aspect-square" />
            ))}

            {days.map((day) => {
              const key = format(day, 'yyyy-MM-dd')
              const dayEvents = eventsByDay.get(key) ?? []
              const today = isToday(day)

              return (
                <div
                  key={key}
                  className={`relative flex aspect-square flex-col items-center rounded-lg p-1 transition-colors ${
                    today
                      ? 'bg-primary/10 ring-1 ring-primary/30'
                      : 'hover:bg-muted/50'
                  }`}
                >
                  <span
                    className={`mt-0.5 text-xs font-medium ${
                      today ? 'font-bold text-primary' : 'text-foreground'
                    }`}
                  >
                    {format(day, 'd')}
                  </span>

                  {dayEvents.length > 0 && (
                    <div className="mt-auto flex items-center gap-0.5 pb-0.5">
                      {dayEvents.slice(0, 3).map((ev) => (
                        <div
                          key={ev.id}
                          className="size-1.5 rounded-full"
                          style={{ backgroundColor: ev.color }}
                        />
                      ))}
                      {dayEvents.length > 3 && (
                        <span className="text-[8px] text-muted-foreground">
                          +{dayEvents.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Legend */}
          <div className="mt-4 flex items-center gap-4 border-t border-border pt-3">
            <div className="flex items-center gap-1.5">
              <div className="size-2 rounded-full bg-red-500" />
              <span className="text-[11px] text-muted-foreground">Deadline</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="size-2 rounded-full bg-indigo-400" />
              <span className="text-[11px] text-muted-foreground">Reunião</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="size-2 rounded-full bg-emerald-400" />
              <span className="text-[11px] text-muted-foreground">Review</span>
            </div>
          </div>
        </div>

        {/* Sidebar: upcoming events */}
        <div>
          <h3 className="mb-4 flex items-center gap-2 font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            <CalendarIcon className="size-4" />
            Próximos Eventos
          </h3>
          <div className="space-y-2">
            {upcomingEvents.map((ev) => {
              const Icon = EVENT_TYPE_ICON[ev.type] ?? CalendarIcon
              return (
                <div
                  key={ev.id}
                  className="rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/20 hover:shadow-sm"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${ev.color}15` }}
                    >
                      <Icon className="size-4" style={{ color: ev.color }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{ev.title}</p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                          <CalendarIcon className="size-3" />
                          {format(ev.date, 'dd MMM', { locale: ptBR })}
                        </span>
                        {ev.time && (
                          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                            <Clock className="size-3" />
                            {ev.time}
                          </span>
                        )}
                      </div>
                      {ev.project && (
                        <p className="mt-1 truncate text-[11px] text-muted-foreground">
                          {ev.project}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
