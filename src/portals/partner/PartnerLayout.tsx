import { useCallback, useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ChevronsLeft, LogOut, Menu, PanelLeftClose, PanelLeftOpen, User, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import { useCurrentMember } from '@/hooks/auth/useCurrentMember'
import { useSidebarStore } from '@/stores/useSidebarStore'
import { partnerNavItems } from '@/components/layout/nav-config'

const SIDEBAR_W = 220
const SIDEBAR_COLLAPSED_W = 68

function useMdUp() {
  const [mdUp, setMdUp] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches,
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const sync = () => setMdUp(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return mdUp
}

export function PartnerLayout() {
  const mdUp = useMdUp()
  const { mode, mobileOpen, cycleMode, setMode, setMobileOpen } = useSidebarStore()
  const { session } = useSession()
  const { data: member } = useCurrentMember()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const displayName = session?.user.email?.split('@')[0] ?? 'Parceiro'
  const initials = displayName.slice(0, 2).toUpperCase()

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut()
    navigate('/auth', { replace: true })
  }, [navigate])

  useEffect(() => {
    setMobileOpen(false)
  }, [pathname, setMobileOpen])

  const sidebarWidth =
    mode === 'expanded' ? SIDEBAR_W : mode === 'compact' ? SIDEBAR_COLLAPSED_W : 0
  const compactRail = mode === 'compact' && !mobileOpen
  const showSidebarLabels = mode === 'expanded' || mobileOpen
  const drawerWidth = mobileOpen ? SIDEBAR_W : sidebarWidth
  const mainOffset = mdUp ? (mode === 'hidden' && !mobileOpen ? 0 : drawerWidth + 12) : 0

  return (
    <div className="flex h-screen overflow-hidden bg-background p-3">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-foreground/10 backdrop-blur-[2px] md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden
        />
      )}

      <aside
        id="portal-sidebar-nav"
        className={cn(
          'fixed inset-y-3 left-3 z-50 flex shrink-0 flex-col overflow-hidden rounded-2xl bg-[#1a1a17] shadow-xl transition-[width,transform,opacity] duration-300 ease-out',
          mobileOpen
            ? 'translate-x-0 opacity-100'
            : '-translate-x-[calc(100%+24px)] md:translate-x-0 md:opacity-100',
          mode === 'hidden' && !mobileOpen && 'md:translate-x-[calc(-100%-12px)] md:opacity-0 md:pointer-events-none md:shadow-none',
        )}
        style={{ width: drawerWidth }}
        aria-hidden={mode === 'hidden' && !mobileOpen ? true : undefined}
      >
        <div
          className={cn(
            'flex h-14 shrink-0 items-center gap-2 border-b border-white/10 px-3',
            compactRail && 'justify-center px-0',
          )}
        >
          <Link
            to="/partner/dashboard"
            className={cn(
              'flex min-w-0 flex-1 items-center gap-2.5 rounded-lg py-1 transition-colors hover:bg-white/[0.07]',
              compactRail && 'flex-none justify-center',
            )}
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary font-heading text-sm font-bold text-primary-foreground shadow-sm">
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
            className="ml-auto shrink-0 rounded-lg p-1.5 text-white/50 transition-colors hover:bg-white/[0.07] hover:text-white md:hidden"
            aria-label="Fechar menu"
          >
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2 py-3">
          {partnerNavItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
            return (
              <Link
                key={item.href}
                to={item.href}
                title={compactRail ? item.label : undefined}
                className={cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  compactRail && 'justify-center px-0',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-white/50 hover:bg-white/[0.07] hover:text-white',
                )}
              >
                <item.icon
                  className={cn(
                    'size-[18px] shrink-0',
                    isActive ? 'text-primary-foreground' : 'text-white/50 group-hover:text-white',
                  )}
                />
                {showSidebarLabels && <span className="truncate">{item.label}</span>}
              </Link>
            )
          })}
        </nav>

        <div className="relative shrink-0 border-t border-white/10 p-2">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className={cn(
              'flex w-full items-center gap-3 rounded-xl px-2 py-2 text-sm transition-colors hover:bg-white/[0.07]',
              compactRail && 'justify-center px-0',
            )}
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {initials}
            </div>
            {showSidebarLabels && (
              <span className="min-w-0 truncate text-left text-sm text-white/70">{displayName}</span>
            )}
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} aria-hidden />
              <div className="absolute bottom-full left-2 right-2 z-50 mb-2 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg">
                <Link
                  to="/partner/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <User className="size-4 shrink-0" />
                  Perfil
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
      </aside>

      <div
        className="flex min-w-0 flex-1 flex-col overflow-hidden"
        style={{ marginLeft: mainOffset }}
      >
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

          <div className="hidden items-center gap-2 md:flex">
            <span className="text-sm font-medium text-foreground">Portal do Parceiro</span>
          </div>

          {member && (
            <span className="mx-auto text-sm text-muted-foreground">
              {member.role?.name ?? 'Parceiro'}
            </span>
          )}

          <div className="ml-auto flex items-center">
            <div className="flex size-8 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
              {initials}
            </div>
          </div>
        </header>

        <main className="min-h-0 flex-1 overflow-y-auto rounded-2xl bg-card p-6 shadow-sm md:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
