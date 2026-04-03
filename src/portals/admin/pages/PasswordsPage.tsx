import { useState } from 'react'
import {
  Plus,
  Folder,
  FolderOpen,
  Eye,
  EyeOff,
  Copy,
  ExternalLink,
  Key,
  Globe,
  Shield,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { MOCK_PARTNERS } from '@/lib/mock-data'
import { toast } from 'sonner'
import { format, subDays } from 'date-fns'

const now = new Date()
const uid = (i: number) => `00000000-0000-0000-0000-00000000000${i}`

interface PasswordEntry {
  id: string
  service: string
  username: string
  password: string
  url: string
  tags: string[]
  updatedAt: Date
  companyId: string | null
}

const TAG_COLORS: Record<string, string> = {
  produção: 'bg-red-500/10 text-red-400',
  staging: 'bg-amber-500/10 text-amber-400',
  desenvolvimento: 'bg-blue-500/10 text-blue-400',
  admin: 'bg-purple-500/10 text-purple-400',
  deploy: 'bg-emerald-500/10 text-emerald-400',
  email: 'bg-pink-500/10 text-pink-400',
  dns: 'bg-cyan-500/10 text-cyan-400',
}

const MOCK_PASSWORDS: PasswordEntry[] = [
  { id: '1', service: 'Hosting cPanel', username: 'technova_admin', password: 'X#9kLm$vQ2nR', url: 'https://cpanel.technova.com.br', tags: ['produção'], updatedAt: subDays(now, 5), companyId: uid(1) },
  { id: '2', service: 'GitHub Organization', username: 'technova-org', password: 'ghp_Abc123XyZ456', url: 'https://github.com/technova-org', tags: ['desenvolvimento'], updatedAt: subDays(now, 12), companyId: uid(1) },
  { id: '3', service: 'AWS Console', username: 'iam-technova@venomw', password: 'AwS!k9#mP2$v', url: 'https://aws.amazon.com/console', tags: ['produção', 'admin'], updatedAt: subDays(now, 3), companyId: uid(1) },
  { id: '4', service: 'Vercel Deploy', username: 'vertigo-team', password: 'vrcl_Tk8nQ3#pM', url: 'https://vercel.com/vertigo-digital', tags: ['deploy', 'produção'], updatedAt: subDays(now, 8), companyId: uid(2) },
  { id: '5', service: 'Firebase Console', username: 'vertigo-firebase@venomw', password: 'Fb!x7Kp$mN2r', url: 'https://console.firebase.google.com', tags: ['produção'], updatedAt: subDays(now, 1), companyId: uid(2) },
  { id: '6', service: 'Google Play Console', username: 'dev@vertigo.digital', password: 'GP#c8Lm$vQ2n', url: 'https://play.google.com/console', tags: ['produção', 'deploy'], updatedAt: subDays(now, 20), companyId: uid(2) },
  { id: '7', service: 'Shopify Partners', username: 'bloom-shopify', password: 'Sh0p!fy#Blm9', url: 'https://partners.shopify.com', tags: ['produção'], updatedAt: subDays(now, 6), companyId: uid(3) },
  { id: '8', service: 'Stripe Dashboard', username: 'bloom-payments', password: 'sk_live_Mn7$kP', url: 'https://dashboard.stripe.com', tags: ['produção', 'admin'], updatedAt: subDays(now, 2), companyId: uid(3) },
  { id: '9', service: 'Supabase Project', username: 'flow-db-admin', password: 'sb_Tk8nQ3#pMx', url: 'https://app.supabase.com', tags: ['produção', 'admin'], updatedAt: subDays(now, 4), companyId: uid(4) },
  { id: '10', service: 'Grafana Cloud', username: 'flow-monitoring', password: 'Grf#n8Kp$vQ2', url: 'https://grafana.com/orgs/flow', tags: ['staging'], updatedAt: subDays(now, 10), companyId: uid(4) },
  { id: '11', service: 'Docker Hub', username: 'corebridge-ops', password: 'Dkr!c9Lm$vN2', url: 'https://hub.docker.com/u/corebridge', tags: ['deploy'], updatedAt: subDays(now, 7), companyId: uid(5) },
  { id: '12', service: 'MongoDB Atlas', username: 'core-atlas-admin', password: 'Mg0#Db8Kp$mN', url: 'https://cloud.mongodb.com', tags: ['produção', 'admin'], updatedAt: subDays(now, 15), companyId: uid(5) },
  { id: '13', service: 'Cloudflare DNS', username: 'venomw-cf-admin', password: 'Cf!x7Kp$mN2r', url: 'https://dash.cloudflare.com', tags: ['dns', 'admin'], updatedAt: subDays(now, 9), companyId: null },
  { id: '14', service: 'Google Workspace', username: 'admin@venomw.com', password: 'Gw$k9Lm#vQ2n', url: 'https://admin.google.com', tags: ['email', 'admin'], updatedAt: subDays(now, 18), companyId: null },
  { id: '15', service: 'Figma Organization', username: 'design@venomw.com', password: 'Fg!m8Kp$vN2r', url: 'https://figma.com', tags: ['desenvolvimento'], updatedAt: subDays(now, 25), companyId: null },
  { id: '16', service: 'Slack Workspace', username: 'admin@venomw.com', password: 'Sl#ck9Lm$vQ2', url: 'https://venomw.slack.com', tags: ['admin'], updatedAt: subDays(now, 30), companyId: null },
]

function maskUsername(username: string): string {
  if (username.length <= 4) return '••••'
  return username.slice(0, 3) + '•'.repeat(Math.min(username.length - 3, 8))
}

export function AdminPasswordsPage() {
  const [selectedCompany, setSelectedCompany] = useState<string | null>(null)
  const [visiblePasswords, setVisiblePasswords] = useState<Set<string>>(new Set())
  const [search, setSearch] = useState('')

  function togglePassword(id: string) {
    setVisiblePasswords(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function copyToClipboard(text: string) {
    navigator.clipboard.writeText(text)
    toast.success('Copiado para a área de transferência')
  }

  const filteredPasswords = MOCK_PASSWORDS
    .filter(p => {
      if (!selectedCompany) return true
      if (selectedCompany === 'geral') return p.companyId === null
      return p.companyId === selectedCompany
    })
    .filter(p => !search || p.service.toLowerCase().includes(search.toLowerCase()) || p.username.toLowerCase().includes(search.toLowerCase()))

  function getPasswordCount(companyId: string | null) {
    if (companyId === 'geral') return MOCK_PASSWORDS.filter(p => p.companyId === null).length
    if (!companyId) return MOCK_PASSWORDS.length
    return MOCK_PASSWORDS.filter(p => p.companyId === companyId).length
  }

  const activeName = (() => {
    if (!selectedCompany) return 'Todas as senhas'
    if (selectedCompany === 'geral') return 'Geral'
    return MOCK_PARTNERS.find(p => p.id === selectedCompany)?.name ?? ''
  })()

  return (
    <div className="mx-auto max-w-[1400px]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold">Cofre de Senhas</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Credenciais organizadas por empresa. Acesso seguro e centralizado.
          </p>
        </div>
        <Button className="gap-2">
          <Plus className="size-4" />
          Nova Senha
        </Button>
      </div>

      <div className="mt-6 flex gap-6">
        {/* Sidebar */}
        <div className="hidden w-64 shrink-0 lg:block">
          <div className="rounded-xl border border-border bg-card p-3">
            <p className="mb-3 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Empresas
            </p>
            <nav className="space-y-0.5">
              <button
                onClick={() => setSelectedCompany(null)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-all',
                  selectedCompany === null
                    ? 'bg-primary/10 font-medium text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Shield className="size-4 shrink-0" />
                <span>Todas</span>
                <span className="ml-auto text-[10px] text-muted-foreground">
                  {MOCK_PASSWORDS.length}
                </span>
              </button>

              {MOCK_PARTNERS.map(partner => {
                const isActive = selectedCompany === partner.id
                const count = getPasswordCount(partner.id)
                return (
                  <button
                    key={partner.id}
                    onClick={() => setSelectedCompany(partner.id)}
                    className={cn(
                      'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-all',
                      isActive
                        ? 'bg-primary/10 font-medium text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    {isActive ? (
                      <FolderOpen className="size-4 shrink-0" />
                    ) : (
                      <Folder className="size-4 shrink-0" />
                    )}
                    <span className="truncate">{partner.name}</span>
                    <span className="ml-auto text-[10px] text-muted-foreground">{count}</span>
                  </button>
                )
              })}

              <button
                onClick={() => setSelectedCompany('geral')}
                className={cn(
                  'flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-all',
                  selectedCompany === 'geral'
                    ? 'bg-primary/10 font-medium text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {selectedCompany === 'geral' ? (
                  <FolderOpen className="size-4 shrink-0" />
                ) : (
                  <Folder className="size-4 shrink-0" />
                )}
                <span>Geral</span>
                <span className="ml-auto text-[10px] text-muted-foreground">
                  {getPasswordCount('geral')}
                </span>
              </button>
            </nav>
          </div>

          <div className="mt-4 rounded-xl border border-border bg-card p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Shield className="size-3.5" />
              <span>Criptografia AES-256</span>
            </div>
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              Todas as senhas são armazenadas com criptografia de ponta a ponta.
            </p>
          </div>
        </div>

        {/* Main area */}
        <div className="min-w-0 flex-1">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <Key className="size-4 text-muted-foreground" />
              <span className="text-sm font-medium">{activeName}</span>
              <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                {filteredPasswords.length}
              </span>
            </div>
            <div className="relative ml-auto w-64">
              <Globe className="absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar serviço..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="h-8 pl-8 text-xs"
              />
            </div>
          </div>

          {filteredPasswords.length === 0 ? (
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-border">
              <div className="text-center">
                <Key className="mx-auto size-8 text-muted-foreground/40" />
                <p className="mt-2 text-sm text-muted-foreground">Nenhuma senha nesta pasta.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredPasswords.map(entry => {
                const isVisible = visiblePasswords.has(entry.id)
                return (
                  <div
                    key={entry.id}
                    className="rounded-xl border border-border bg-card p-4 transition-all hover:border-primary/20"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                          <Key className="size-4 text-primary" />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold">{entry.service}</h3>
                          <a
                            href={entry.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
                          >
                            {entry.url.replace(/^https?:\/\//, '')}
                            <ExternalLink className="size-3" />
                          </a>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {entry.tags.map(tag => (
                          <span
                            key={tag}
                            className={cn(
                              'rounded px-1.5 py-0.5 text-[10px] font-medium',
                              TAG_COLORS[tag] ?? 'bg-muted text-muted-foreground',
                            )}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {/* Username */}
                      <div className="rounded-lg bg-muted/50 px-3 py-2">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          Usuário
                        </p>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="font-mono text-sm">{maskUsername(entry.username)}</span>
                          <Button
                            variant="ghost"
                            size="icon-xs"
                            onClick={() => copyToClipboard(entry.username)}
                            title="Copiar usuário"
                          >
                            <Copy className="size-3" />
                          </Button>
                        </div>
                      </div>

                      {/* Password */}
                      <div className="rounded-lg bg-muted/50 px-3 py-2">
                        <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                          Senha
                        </p>
                        <div className="mt-1 flex items-center justify-between">
                          <span className="font-mono text-sm">
                            {isVisible ? entry.password : '••••••••••••'}
                          </span>
                          <div className="flex items-center gap-0.5">
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              onClick={() => togglePassword(entry.id)}
                              title={isVisible ? 'Ocultar' : 'Mostrar'}
                            >
                              {isVisible ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-xs"
                              onClick={() => copyToClipboard(entry.password)}
                              title="Copiar senha"
                            >
                              <Copy className="size-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                      <span className="text-[11px] text-muted-foreground">
                        Atualizado em {format(entry.updatedAt, 'dd/MM/yyyy')}
                      </span>
                      {entry.companyId && (
                        <span className="text-[11px] text-muted-foreground">
                          {MOCK_PARTNERS.find(p => p.id === entry.companyId)?.name}
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
