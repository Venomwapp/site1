import { useMemo, useRef, useEffect, useState } from 'react'
import {
  differenceInDays, addDays, format, isAfter, isBefore,
  startOfWeek, eachWeekOfInterval, startOfDay,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CalendarRange, ChevronLeft, ChevronRight } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { MOCK_PROJECTS } from '@/lib/mock-data'
import { cn } from '@/lib/utils'

const DAY_WIDTH = 36
const ROW_HEIGHT = 52
const HEADER_HEIGHT = 64
const NAME_COL_WIDTH = 220

const PROJECT_COLORS = [
  { bg: 'bg-primary/20', fill: 'bg-primary', text: 'text-primary' },
  { bg: 'bg-chart-2/20', fill: 'bg-chart-2', text: 'text-chart-2' },
  { bg: 'bg-chart-3/20', fill: 'bg-chart-3', text: 'text-chart-3' },
  { bg: 'bg-chart-4/20', fill: 'bg-chart-4', text: 'text-chart-4' },
  { bg: 'bg-chart-5/20', fill: 'bg-chart-5', text: 'text-chart-5' },
]

function statusLabel(status: string) {
  switch (status) {
    case 'em_andamento': return 'Em andamento'
    case 'concluido': return 'Concluído'
    case 'planejamento': return 'Planejamento'
    default: return status
  }
}

function statusBadgeClass(status: string) {
  switch (status) {
    case 'em_andamento': return 'border-0 bg-primary/15 text-primary'
    case 'concluido': return 'border-0 bg-emerald-500/15 text-emerald-600'
    case 'planejamento': return 'border-0 bg-blue-500/15 text-blue-600'
    default: return 'border-0 bg-muted text-muted-foreground'
  }
}

export function AdminTimelinePage() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [viewOffset, setViewOffset] = useState(0)

  const { rangeStart, rangeEnd, weeks, today, projects } = useMemo(() => {
    const today = startOfDay(new Date())

    const allStarts = MOCK_PROJECTS.map(p => new Date(`${p.start_date}T12:00:00`))
    const allEnds = MOCK_PROJECTS.map(p => new Date(`${p.deadline}T12:00:00`))

    const earliest = allStarts.reduce((a, b) => (isBefore(a, b) ? a : b))
    const latest = allEnds.reduce((a, b) => (isAfter(a, b) ? a : b))

    const rangeStart = startOfWeek(addDays(earliest, viewOffset * 7 * 4 - 14), { locale: ptBR })
    const rangeEnd = addDays(latest, viewOffset * 7 * 4 + 21)

    const weeks = eachWeekOfInterval({ start: rangeStart, end: rangeEnd }, { locale: ptBR })

    const projects = MOCK_PROJECTS.map((p, i) => {
      const start = new Date(`${p.start_date}T12:00:00`)
      const end = new Date(`${p.deadline}T12:00:00`)
      const offsetDays = differenceInDays(start, rangeStart)
      const duration = Math.max(1, differenceInDays(end, start))
      return {
        ...p,
        start,
        end,
        offsetDays,
        duration,
        color: PROJECT_COLORS[i % PROJECT_COLORS.length],
      }
    })

    return { rangeStart, rangeEnd, weeks, today, projects }
  }, [viewOffset])

  const totalDays = differenceInDays(rangeEnd, rangeStart)
  const todayOffset = differenceInDays(today, rangeStart)

  useEffect(() => {
    if (scrollRef.current) {
      const todayPx = todayOffset * DAY_WIDTH - scrollRef.current.clientWidth / 2
      scrollRef.current.scrollLeft = Math.max(0, todayPx)
    }
  }, [todayOffset])

  return (
    <div className="min-h-full bg-background p-6 md:p-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        {/* Header */}
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-sm">
              <CalendarRange className="size-5" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground md:text-3xl">
                Timeline
              </h1>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Visualização temporal dos projetos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setViewOffset(o => o - 1)}>
              <ChevronLeft className="size-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setViewOffset(0)}>
              Hoje
            </Button>
            <Button variant="outline" size="icon" onClick={() => setViewOffset(o => o + 1)}>
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </header>

        {/* Timeline Container */}
        <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <div className="flex">
            {/* Fixed Project Names Column */}
            <div className="shrink-0 border-r border-border" style={{ width: NAME_COL_WIDTH }}>
              <div
                className="flex items-end border-b border-border bg-secondary px-4"
                style={{ height: HEADER_HEIGHT }}
              >
                <span className="pb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Projeto
                </span>
              </div>
              {projects.map((project, idx) => (
                <div
                  key={project.id}
                  className={cn(
                    'flex items-center gap-2 border-b border-border px-4',
                    idx % 2 === 0 ? 'bg-card' : 'bg-secondary/50'
                  )}
                  style={{ height: ROW_HEIGHT }}
                >
                  <div className={cn('size-2 shrink-0 rounded-full', project.color.fill)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{project.name}</p>
                    <p className="truncate text-[10px] text-muted-foreground">{project.partner?.name}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Scrollable Grid */}
            <div ref={scrollRef} className="flex-1 overflow-x-auto">
              <div style={{ width: totalDays * DAY_WIDTH, minWidth: '100%' }}>
                {/* Week Headers */}
                <div
                  className="relative flex border-b border-border bg-secondary"
                  style={{ height: HEADER_HEIGHT }}
                >
                  {weeks.map((week, i) => {
                    const offset = differenceInDays(week, rangeStart)
                    const nextWeek = weeks[i + 1] ?? rangeEnd
                    const weekDays = differenceInDays(nextWeek, week)
                    return (
                      <div
                        key={week.toISOString()}
                        className="flex flex-col justify-end border-r border-border/50 pb-2 pl-2"
                        style={{
                          position: 'absolute',
                          left: offset * DAY_WIDTH,
                          width: weekDays * DAY_WIDTH,
                        }}
                      >
                        <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          {format(week, 'MMM', { locale: ptBR })}
                        </span>
                        <span className="text-xs font-semibold text-foreground">
                          {format(week, 'dd', { locale: ptBR })}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {/* Rows */}
                <div className="relative">
                  {/* Vertical week lines */}
                  {weeks.map(week => {
                    const offset = differenceInDays(week, rangeStart)
                    return (
                      <div
                        key={`line-${week.toISOString()}`}
                        className="absolute top-0 bottom-0 w-px bg-border/40"
                        style={{ left: offset * DAY_WIDTH }}
                      />
                    )
                  })}

                  {/* Today marker */}
                  {todayOffset >= 0 && todayOffset <= totalDays && (
                    <div
                      className="absolute top-0 bottom-0 z-10 w-0.5 bg-destructive/70"
                      style={{
                        left: todayOffset * DAY_WIDTH,
                        borderLeft: '1px dashed',
                        borderColor: 'var(--destructive)',
                      }}
                    >
                      <div className="absolute -top-0 left-1/2 -translate-x-1/2 rounded-b-md bg-destructive px-1.5 py-0.5 text-[9px] font-bold text-destructive-foreground">
                        HOJE
                      </div>
                    </div>
                  )}

                  {/* Project Bars */}
                  {projects.map((project, idx) => {
                    const left = Math.max(0, project.offsetDays * DAY_WIDTH)
                    const width = Math.max(DAY_WIDTH, project.duration * DAY_WIDTH)
                    const progressWidth = (project.progress / 100) * width

                    return (
                      <div
                        key={project.id}
                        className={cn(
                          'relative border-b border-border',
                          idx % 2 === 0 ? 'bg-card' : 'bg-secondary/50'
                        )}
                        style={{ height: ROW_HEIGHT }}
                      >
                        <div
                          className={cn(
                            'absolute top-2.5 flex items-center rounded-md transition-all',
                            project.color.bg
                          )}
                          style={{
                            left,
                            width,
                            height: ROW_HEIGHT - 20,
                          }}
                        >
                          {/* Progress fill */}
                          <div
                            className={cn('absolute inset-y-0 left-0 rounded-md opacity-60', project.color.fill)}
                            style={{ width: progressWidth }}
                          />
                          <span className="relative z-[1] truncate px-2 text-[11px] font-semibold text-foreground">
                            {project.name}
                            <span className="ml-1 font-normal text-muted-foreground">
                              {project.progress}%
                            </span>
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Legenda:</span>
          {MOCK_PROJECTS.map((p, i) => (
            <div key={p.id} className="flex items-center gap-2">
              <div className={cn('size-3 rounded-sm', PROJECT_COLORS[i % PROJECT_COLORS.length].fill)} />
              <span className="text-xs text-foreground">{p.name}</span>
              <Badge variant="secondary" className={cn('text-[9px]', statusBadgeClass(p.status))}>
                {statusLabel(p.status)}
              </Badge>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
