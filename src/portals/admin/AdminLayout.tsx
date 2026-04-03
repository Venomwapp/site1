import { useCallback, useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Bell,
  ChevronRight,
  ChevronsLeft,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import { useCurrentMember } from '@/hooks/auth/useCurrentMember'
import { useNotifications } from '@/hooks/useNotifications'
import { useSidebarStore } from '@/stores/useSidebarStore'
import { adminNavGroups, type NavGroup } from '@/components/layout/nav-config'
import { CommandPalette } from '@/components/layout/CommandPalette'

const SIDEBAR_W = 240
const SIDEBAR_COLLAPSED_W = 68
const SIDEBAR_GAP = 12

const breadcrumbMap: Record<string, string> = {
  admin: 'Admin',
  dashboard: 'Dashboard',
  projects: 'Projetos',
  new: 'Novo',
  board: 'Board',
  sprints: 'Sprints',
  timeline: 'Timeline',
  calendar: 'Calendário',
  leads: 'Leads',
  partners: 'Parceiros',
  financeiro: 'Financeiro',
  invoices: 'Faturas',
  reports: 'Relatórios',
  team: 'Equipe',
  roles: 'Roles',
  invites: 'Convites',
  'time-tracking': 'Time Tracking',
  documents: 'Documentos',
  chat: 'Chat',
  passwords: 'Senhas',
  bugs: 'Bugs',
  notifications: 'Notificações',
  settings: 'Configurações',
  workspace: 'Workspace',
  kanban: 'Kanban',
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function adminSegmentLabel(seg: string, i: number, segments: string[]): string {
  if (breadcrumbMap[seg]) return breadcrumbMap[seg]
  if (i > 0 && segments[i - 1] === 'kanban' && UUID_RE.test(seg)) return 'Projeto'
  if (i > 0 && segments[i - 1] === 'projects' && UUID_RE.test(seg)) return 'Projeto'
  return seg
}

function useBreadcrumbs() {
  const { pathname } = useLocation()
  const segments = pathname.split('/').filter(Boolean)
  return segments.map((seg, i) => ({
    label: adminSegmentLabel(seg, i, segments),
    href: '/' + segments.slice(0, i + 1).join('/'),
    isLast: i === segments.length - 1,
  }))
}

function SidebarNavGroups({
  groups,
  compactRail,
  pathname,
}: {
  groups: NavGroup[]
  compactRail: boolean
  pathname: string
}) {
  return (
    <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto overflow-x-hidden px-2 py-2">
      {groups.map((group, gi) => (
        <div key={gi}>
          {group.label && !compactRail && (
            <span className="mb-1 mt-3 block px-3 text-[10px] font-semibold uppercase tracking-widest text-white/30 first:mt-0">
              {group.label}
            </span>
          )}
          {gi > 0 && compactRail && <div className="mx-2 my-2 h-px shrink-0 bg-white/10" />}
          {group.items.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.label + item.href}
                to={item.href}
                title={compactRail ? item.label : undefined}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-all',
                  compactRail && 'justify-center px-0',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-white/50 hover:bg-white/[0.07] hover:text-white/90',
                )}
              >
                <item.icon
                  className={cn(
                    'size-[18px] shrink-0',
                    isActive ? 'text-primary-foreground' : '',
                  )}
                />
                {!compactRail && <span className="truncate">{item.label}</span>}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

function UserFooter({ compactRail }: { compactRail: boolean }) {
  const { data: member } = useCurrentMember()
  const { session } = useSession()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const displayName = member?.role?.name ?? session?.user.email?.split('@')[0] ?? 'Usuário'
  const initials = displayName.slice(0, 2).toUpperCase()

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut()
    navigate('/auth', { replace: true })
  }, [navigate])

  return (
    <div className="relative shrink-0 border-t border-white/10 p-2">
      <button
        type="button"
        onClick={() => setMenuOpen(!menuOpen)}
        className={cn(
          'flex w-full items-center gap-3 rounded-xl px-2 py-2 text-sm transition-colors hover:bg-white/[0.07]',
          compactRail && 'justify-center px-0',
        )}
      >
        <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {initials}
        </div>
        {!compactRail && (
          <span className="min-w-0 truncate text-left text-sm font-medium text-white/70">
            {displayName}
          </span>
        )}
      </button>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} aria-hidden />
          <div className="absolute bottom-full left-2 right-2 z-50 mb-2 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-xl">
            <Link
              to="/admin/settings"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <User className="size-4 shrink-0" />
              Perfil
            </Link>
            <Link
              to="/admin/settings/workspace"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Settings className="size-4 shrink-0" />
              Configurações
            </Link>
            <div className="h-px bg-border" />
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="size-4 shrink-0" />
              Sair
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export function AdminLayout() {
  const { mode, mobileOpen, cycleMode, setMode, setMobileOpen } = useSidebarStore()
  const [cmdOpen, setCmdOpen] = useState(false)
  const { unreadCount } = useNotifications()
  const { pathname } = useLocation()
  const breadcrumbs = useBreadcrumbs()

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCmdOpen((o) => !o)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname, setMobileOpen])

  const sidebarWidth =
    mode === 'expanded' ? SIDEBAR_W : mode === 'compact' ? SIDEBAR_COLLAPSED_W : 0
  const compactRail = mode === 'compact' && !mobileOpen
  const showSidebarLabels = mode === 'expanded' || mobileOpen
  const drawerWidth = mobileOpen ? SIDEBAR_W : sidebarWidth

  return (
    <div className="flex h-screen overflow-hidden bg-background p-3">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/15 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
      )}

      {/* Floating dark sidebar */}
      <aside
        id="portal-sidebar-nav"
        className={cn(
          'fixed inset-y-3 left-3 z-50 flex shrink-0 flex-col rounded-2xl bg-[#1a1a17] shadow-xl transition-[width,transform] duration-300 ease-out md:relative md:inset-auto md:z-auto',
          mobileOpen ? 'translate-x-0' : '-translate-x-[calc(100%+24px)] md:translate-x-0',
          mode === 'hidden' && !mobileOpen && 'md:min-w-0 md:overflow-hidden md:border-0 md:p-0 md:opacity-0 md:shadow-none md:pointer-events-none',
        )}
        style={{ width: drawerWidth }}
        aria-hidden={mode === 'hidden' && !mobileOpen ? true : undefined}
      >
        {/* Logo */}
        <div
          className={cn(
            'flex h-14 shrink-0 items-center px-3',
            compactRail ? 'justify-center px-0' : 'gap-2',
          )}
        >
          <Link
            to="/admin/dashboard"
            className={cn(
              'flex min-w-0 items-center gap-2.5 rounded-lg',
              compactRail && 'justify-center',
            )}
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary font-heading text-sm font-bold text-primary-foreground">
              V
            </div>
            {showSidebarLabels && (
              <span className="truncate font-heading text-base font-bold tracking-tight text-white">
                VenomW
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="ml-auto shrink-0 rounded-lg p-1.5 text-white/40 transition-colors hover:bg-white/10 hover:text-white md:hidden"
            aria-label="Fechar menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <SidebarNavGroups
          groups={adminNavGroups}
          compactRail={compactRail}
          pathname={pathname}
        />

        <UserFooter compactRail={compactRail} />
      </aside>

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden" style={{ marginLeft: SIDEBAR_GAP }}>
        {/* Top bar */}
        <header className="mb-3 flex h-12 shrink-0 items-center gap-3 rounded-2xl bg-card px-4 shadow-sm">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
            aria-label="Abrir menu"
          >
            <Menu className="size-5" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (mode === 'hidden') setMode('expanded')
              else cycleMode()
            }}
            className="hidden rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:inline-flex"
            title={
              mode === 'hidden'
                ? 'Mostrar menu lateral'
                : mode === 'compact'
                  ? 'Ocultar menu lateral'
                  : 'Recolher menu (só ícones)'
            }
            aria-expanded={mode !== 'hidden'}
            aria-controls="portal-sidebar-nav"
          >
            {mode === 'hidden' ? (
              <PanelLeftOpen className="size-4" />
            ) : mode === 'compact' ? (
              <ChevronsLeft className="size-4" />
            ) : (
              <PanelLeftClose className="size-4" />
            )}
          </button>

          <nav className="hidden min-w-0 items-center gap-1 text-sm md:flex" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, i) => (
              <span key={crumb.href} className="flex min-w-0 items-center gap-1">
                {i > 0 && <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />}
                {crumb.isLast ? (
                  <span className="truncate font-medium text-foreground">{crumb.label}</span>
                ) : (
                  <Link to={crumb.href} className="truncate text-muted-foreground transition-colors hover:text-foreground">
                    {crumb.label}
                  </Link>
                )}
              </span>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <Search className="size-3.5 shrink-0" />
              <span className="hidden lg:inline">Buscar...</span>
              <kbd className="hidden rounded-md border border-border bg-background px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground lg:inline">
                ⌘K
              </kbd>
            </button>

            <Link
              to="/admin/notifications"
              className="relative rounded-xl p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="Notificações"
            >
              <Bell className="size-4" />
              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-card p-6 shadow-sm md:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} portalPrefix="/admin" />
    </div>
  )
}
