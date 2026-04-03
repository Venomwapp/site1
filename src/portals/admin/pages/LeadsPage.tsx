import { useMemo } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MOCK_LEAD_STAGES, MOCK_LEADS } from '@/lib/mock-data'

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 80
      ? 'bg-emerald-500/15 text-emerald-400'
      : score >= 60
        ? 'bg-amber-500/15 text-amber-400'
        : 'bg-red-500/15 text-red-400'

  return (
    <Badge className={`h-5 border-0 px-2 text-[11px] font-semibold ${color}`}>
      {score}
    </Badge>
  )
}

export function AdminLeadsPage() {
  const grouped = useMemo(() => {
    const map = new Map<string, typeof MOCK_LEADS>()
    for (const stage of MOCK_LEAD_STAGES) {
      map.set(stage.id, [])
    }
    for (const lead of MOCK_LEADS) {
      map.get(lead.stage_id)?.push(lead)
    }
    return map
  }, [])

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Leads</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pipeline de prospecção e qualificação.
          </p>
        </div>
        <Button>
          <Plus className="size-4" />
          Novo Lead
        </Button>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {MOCK_LEAD_STAGES.map((stage) => {
          const stageLeads = grouped.get(stage.id) ?? []
          return (
            <div
              key={stage.id}
              className="w-72 shrink-0 rounded-xl border border-border bg-muted/30"
            >
              {/* Column header */}
              <div className="rounded-t-xl px-4 py-3" style={{ backgroundColor: `${stage.color}18` }}>
                <div className="flex items-center gap-2">
                  <div
                    className="size-3 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                  <span className="text-sm font-semibold">{stage.name}</span>
                  <span className="ml-auto rounded-full bg-card px-2 py-0.5 text-xs font-medium text-muted-foreground">
                    {stageLeads.length}
                  </span>
                </div>
              </div>

              {/* Cards */}
              <div className="space-y-3 p-3">
                {stageLeads.length === 0 ? (
                  <div className="flex h-20 items-center justify-center rounded-lg border border-dashed border-border">
                    <p className="text-xs italic text-muted-foreground">Nenhum lead</p>
                  </div>
                ) : (
                  stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/20 hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">{lead.name}</p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {lead.company}
                          </p>
                        </div>
                        <ScoreBadge score={lead.score} />
                      </div>
                      <p className="mt-2 truncate text-xs text-muted-foreground">
                        {lead.email}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
