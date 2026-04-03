import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ArrowRight, Mail, Phone, FolderKanban } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MOCK_PARTNERS, MOCK_PROJECTS } from '@/lib/mock-data'

export function AdminPartnersPage() {
  const projectCounts = useMemo(() => {
    const counts = new Map<string, number>()
    for (const project of MOCK_PROJECTS) {
      const pid = project.partner_id
      counts.set(pid, (counts.get(pid) ?? 0) + 1)
    }
    return counts
  }, [])

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Parceiros</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Empresas e clientes parceiros.
          </p>
        </div>
        <Button>
          <Plus className="size-4" />
          Novo Parceiro
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MOCK_PARTNERS.map((partner) => {
          const count = projectCounts.get(partner.id) ?? 0
          return (
            <Link
              key={partner.id}
              to={`/admin/partners/${partner.id}`}
              className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5"
            >
              <div className="flex items-start justify-between">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
                  <span className="text-sm font-bold text-primary">
                    {partner.name.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <ArrowRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </div>

              <h3 className="mt-4 text-sm font-bold">{partner.name}</h3>

              <div className="mt-3 space-y-1.5">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Mail className="size-3.5 shrink-0" />
                  <span className="truncate">{partner.email}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Phone className="size-3.5 shrink-0" />
                  <span>{partner.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <FolderKanban className="size-3.5 shrink-0" />
                  <span>
                    {count} {count === 1 ? 'projeto' : 'projetos'}
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
