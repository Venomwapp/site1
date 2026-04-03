import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Command as CommandPrimitive } from 'cmdk'
import {
  Search,
  FolderKanban,
  Users,
  Columns3,
  LayoutDashboard,
  FileText,
  MessageSquare,
  Settings,
  BarChart3,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const quickLinks = [
  { label: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
  { label: 'Projetos', icon: FolderKanban, href: '/admin/projects' },
  { label: 'Kanban', icon: Columns3, href: '/admin/kanban' },
  { label: 'Parceiros', icon: Users, href: '/admin/partners' },
  { label: 'Documentos', icon: FileText, href: '/admin/documents' },
  { label: 'Chat', icon: MessageSquare, href: '/admin/chat' },
  { label: 'Relatórios', icon: BarChart3, href: '/admin/reports' },
  { label: 'Configurações', icon: Settings, href: '/admin/settings' },
]

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  portalPrefix?: string
}

export function CommandPalette({ open, onOpenChange, portalPrefix = '/admin' }: CommandPaletteProps) {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const handleSelect = useCallback(
    (href: string) => {
      onOpenChange(false)
      setSearch('')
      navigate(href)
    },
    [navigate, onOpenChange],
  )

  useEffect(() => {
    if (!open) setSearch('')
  }, [open])

  const filteredLinks = quickLinks.map((link) => ({
    ...link,
    href: link.href.replace('/admin', portalPrefix),
  }))

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50">
      <div
        className="absolute inset-0 bg-foreground/15 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative mx-auto mt-[20vh] w-full max-w-lg px-4">
        <CommandPrimitive
          className="overflow-hidden rounded-xl border border-border bg-card shadow-2xl"
          onKeyDown={(e) => {
            if (e.key === 'Escape') onOpenChange(false)
          }}
        >
          <div className="flex items-center gap-2 border-b border-border px-4">
            <Search className="size-4 text-muted-foreground" />
            <CommandPrimitive.Input
              value={search}
              onValueChange={setSearch}
              placeholder="Buscar projetos, tarefas, parceiros..."
              className="h-12 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              autoFocus
            />
            <kbd className="hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline">
              ESC
            </kbd>
          </div>
          <CommandPrimitive.List className="max-h-72 overflow-y-auto p-2">
            <CommandPrimitive.Empty className="py-8 text-center text-sm text-muted-foreground">
              Nenhum resultado encontrado.
            </CommandPrimitive.Empty>
            <CommandPrimitive.Group
              heading="Navegação Rápida"
              className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
            >
              {filteredLinks.map((link) => (
                <CommandPrimitive.Item
                  key={link.href + link.label}
                  value={link.label}
                  onSelect={() => handleSelect(link.href)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-foreground/80',
                    'data-[selected=true]:bg-muted data-[selected=true]:text-foreground',
                  )}
                >
                  <link.icon className="size-4 text-muted-foreground" />
                  {link.label}
                </CommandPrimitive.Item>
              ))}
            </CommandPrimitive.Group>
          </CommandPrimitive.List>
        </CommandPrimitive>
      </div>
    </div>
  )
}
