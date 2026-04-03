import { useEffect, useMemo, useState } from 'react'
import {
  Shield,
  Plus,
  Trash2,
  Loader2,
  Users,
  Crown,
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Columns3,
  GanttChart,
  Calendar,
  Target,
  DollarSign,
  Receipt,
  Clock,
  FileText,
  MessageSquare,
  KeyRound,
  Bug,
  BarChart3,
  PenTool,
  Settings,
  Briefcase,
  Zap,
  Star,
  Heart,
  Flame,
  Sparkles,
  Rocket,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import {
  useRoles,
  useRoleUserCounts,
  useCreateRole,
  useUpdateRole,
  useDeleteRole,
  type Role,
} from '@/hooks/roles/useRoles'
import {
  MODULES,
  ACTIONS,
  parsePermissions,
  buildEmptyPermissions,
  type RolePermissions,
} from '@/utils/helpers/permissions'

const PRESET_COLORS = [
  '#22d4a0', '#0ea5e9', '#818cf8', '#f59e0b',
  '#ef4444', '#ec4899', '#8b5cf6', '#14b8a6',
  '#f97316', '#84cc16', '#06b6d4', '#6366f1',
]

const ICON_OPTIONS: { name: string; icon: LucideIcon }[] = [
  { name: 'shield', icon: Shield },
  { name: 'crown', icon: Crown },
  { name: 'users', icon: Users },
  { name: 'briefcase', icon: Briefcase },
  { name: 'zap', icon: Zap },
  { name: 'star', icon: Star },
  { name: 'heart', icon: Heart },
  { name: 'flame', icon: Flame },
  { name: 'sparkles', icon: Sparkles },
  { name: 'rocket', icon: Rocket },
  { name: 'settings', icon: Settings },
  { name: 'target', icon: Target },
]

type PortalType = 'admin' | 'member' | 'partner'

const PORTAL_LABELS: Record<PortalType, string> = {
  admin: 'Admin',
  member: 'Membro da Equipe',
  partner: 'Parceiro',
}

const PORTAL_COLORS: Record<string, string> = {
  admin: 'bg-purple-500/15 text-purple-400',
  member: 'bg-sky-500/15 text-sky-400',
  partner: 'bg-emerald-500/15 text-emerald-400',
}

interface FormState {
  name: string
  description: string
  color: string
  icon: string
  portal_type: PortalType
  permissions: RolePermissions
}

const EMPTY_FORM: FormState = {
  name: '',
  description: '',
  color: PRESET_COLORS[0],
  icon: 'shield',
  portal_type: 'member',
  permissions: buildEmptyPermissions(),
}

function roleToForm(role: Role): FormState {
  return {
    name: role.name,
    description: role.description ?? '',
    color: role.color ?? PRESET_COLORS[0],
    icon: role.icon ?? 'shield',
    portal_type: (role.portal_type as PortalType) ?? 'member',
    permissions: parsePermissions(role.permissions),
  }
}

function getIconComponent(name: string): LucideIcon {
  return ICON_OPTIONS.find((i) => i.name === name)?.icon ?? Shield
}

export function AdminRolesPage() {
  const { data: roles = [], isLoading } = useRoles()
  const { data: userCounts = {} } = useRoleUserCounts()
  const createRole = useCreateRole()
  const updateRole = useUpdateRole()
  const deleteRole = useDeleteRole()

  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedId) ?? null,
    [roles, selectedId],
  )

  useEffect(() => {
    if (selectedRole) {
      setForm(roleToForm(selectedRole))
    }
  }, [selectedRole])

  function handleSelectRole(role: Role) {
    setIsCreating(false)
    setSelectedId(role.id)
  }

  function handleNewRole() {
    setIsCreating(true)
    setSelectedId(null)
    setForm(EMPTY_FORM)
  }

  function handleCancel() {
    setIsCreating(false)
    setSelectedId(null)
  }

  function handleSave() {
    const payload = {
      name: form.name,
      description: form.description || null,
      color: form.color,
      icon: form.icon,
      portal_type: form.portal_type,
      permissions: form.permissions as unknown as Record<string, unknown>,
    }

    if (isCreating) {
      createRole.mutate(payload, {
        onSuccess: (data) => {
          setIsCreating(false)
          setSelectedId(data.id)
        },
      })
    } else if (selectedId) {
      updateRole.mutate({ id: selectedId, ...payload })
    }
  }

  function handleDelete() {
    if (!selectedId) return
    deleteRole.mutate(selectedId, {
      onSuccess: () => {
        setSelectedId(null)
      },
    })
  }

  function setModuleEnabled(key: string, enabled: boolean) {
    setForm((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        modules: { ...prev.permissions.modules, [key]: enabled },
      },
    }))
  }

  function setActionEnabled(key: string, enabled: boolean) {
    setForm((prev) => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        actions: { ...prev.permissions.actions, [key]: enabled },
      },
    }))
  }

  const isSaving = createRole.isPending || updateRole.isPending
  const showForm = isCreating || selectedId !== null
  const isSystem = selectedRole?.is_system ?? false

  const previewModules = MODULES.filter((m) => form.permissions.modules[m.key])

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1400px]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Funções & Permissões</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie as roles e permissões de acesso da equipe.
          </p>
        </div>
        <Button onClick={handleNewRole} className="gap-2">
          <Plus className="size-4" />
          Nova Função
        </Button>
      </div>

      <div className="flex gap-6">
        {/* Left column — Role list */}
        <div className="w-80 shrink-0 space-y-2">
          {roles.map((role) => {
            const IconComp = getIconComponent(role.icon ?? 'shield')
            const count = userCounts[role.id] ?? 0
            const isActive = selectedId === role.id

            return (
              <button
                key={role.id}
                onClick={() => handleSelectRole(role)}
                className={`group flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${
                  isActive
                    ? 'border-primary/30 bg-primary/5'
                    : 'border-border bg-card hover:border-primary/20'
                }`}
              >
                <div
                  className="flex size-10 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${role.color ?? '#22d4a0'}20` }}
                >
                  <IconComp
                    className="size-5"
                    style={{ color: role.color ?? '#22d4a0' }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold">{role.name}</p>
                    {role.is_system && (
                      <Badge variant="outline" className="shrink-0 text-[10px]">
                        Sistema
                      </Badge>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2">
                    <Badge className={`border-0 text-[10px] ${PORTAL_COLORS[role.portal_type] ?? ''}`}>
                      {PORTAL_LABELS[role.portal_type as PortalType] ?? role.portal_type}
                    </Badge>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="size-3" />
                      {count}
                    </span>
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* Right column — Form */}
        <div className="min-w-0 flex-1">
          {!showForm ? (
            <div className="flex h-96 flex-col items-center justify-center rounded-xl border border-dashed border-border text-center">
              <Shield className="mb-3 size-12 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">
                Selecione uma função ou crie uma nova.
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[calc(100vh-12rem)]">
              <div className="space-y-8 pr-4">
                {/* Basic info */}
                <section className="space-y-4 rounded-xl border border-border bg-card p-6">
                  <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Informações básicas
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="role-name">Nome *</Label>
                      <Input
                        id="role-name"
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Ex: Designer Sênior"
                        disabled={isSystem}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Portal</Label>
                      <div className="flex gap-2">
                        {(['admin', 'member', 'partner'] as PortalType[]).map((pt) => (
                          <button
                            key={pt}
                            onClick={() => !isSystem && setForm({ ...form, portal_type: pt })}
                            disabled={isSystem}
                            className={`flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-all ${
                              form.portal_type === pt
                                ? 'border-primary bg-primary/10 text-primary'
                                : 'border-border text-muted-foreground hover:border-primary/30'
                            } disabled:opacity-50`}
                          >
                            {PORTAL_LABELS[pt]}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role-desc">Descrição</Label>
                    <Textarea
                      id="role-desc"
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Descreva as responsabilidades desta função..."
                      rows={2}
                      disabled={isSystem}
                    />
                  </div>
                </section>

                {/* Color picker */}
                <section className="space-y-4 rounded-xl border border-border bg-card p-6">
                  <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Cor
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    {PRESET_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setForm({ ...form, color: c })}
                        className={`size-8 rounded-full transition-all ${
                          form.color === c
                            ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                            : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    <div className="flex items-center gap-2 rounded-lg border border-border px-2 py-1">
                      <div
                        className="size-5 rounded"
                        style={{ backgroundColor: form.color }}
                      />
                      <Input
                        value={form.color}
                        onChange={(e) => setForm({ ...form, color: e.target.value })}
                        className="h-7 w-24 border-0 bg-transparent p-0 text-xs"
                        placeholder="#hex"
                      />
                    </div>
                  </div>
                </section>

                {/* Icon picker */}
                <section className="space-y-4 rounded-xl border border-border bg-card p-6">
                  <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Ícone
                  </h3>
                  <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
                    {ICON_OPTIONS.map((opt) => (
                      <button
                        key={opt.name}
                        onClick={() => setForm({ ...form, icon: opt.name })}
                        className={`flex size-10 items-center justify-center rounded-lg transition-all ${
                          form.icon === opt.name
                            ? 'bg-primary/15 text-primary ring-1 ring-primary/30'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                      >
                        <opt.icon className="size-5" />
                      </button>
                    ))}
                  </div>
                </section>

                {/* Modules */}
                <section className="space-y-4 rounded-xl border border-border bg-card p-6">
                  <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Módulos
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Controle quais módulos ficam visíveis no menu para esta função.
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {MODULES.map((mod) => (
                      <div
                        key={mod.key}
                        className="flex items-center justify-between rounded-lg border border-border p-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <mod.icon className="size-4 text-muted-foreground" />
                          <span className="text-sm font-medium">{mod.label}</span>
                        </div>
                        <Switch
                          checked={form.permissions.modules[mod.key] ?? false}
                          onCheckedChange={(v) => setModuleEnabled(mod.key, v)}
                        />
                      </div>
                    ))}
                  </div>
                </section>

                {/* Actions */}
                <section className="space-y-4 rounded-xl border border-border bg-card p-6">
                  <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Ações
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {ACTIONS.map((action) => (
                      <label
                        key={action.key}
                        className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
                      >
                        <Checkbox
                          checked={form.permissions.actions[action.key] ?? false}
                          onCheckedChange={(v) => setActionEnabled(action.key, !!v)}
                        />
                        <span className="text-sm">{action.label}</span>
                      </label>
                    ))}
                  </div>
                </section>

                {/* Preview */}
                <section className="space-y-4 rounded-xl border border-border bg-card p-6">
                  <h3 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    Preview do menu
                  </h3>
                  <div className="mx-auto w-56 overflow-hidden rounded-xl border border-border bg-background">
                    <div className="flex items-center gap-2 border-b border-border px-4 py-3">
                      <div
                        className="flex size-7 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${form.color}25` }}
                      >
                        {(() => {
                          const PreviewIcon = getIconComponent(form.icon)
                          return <PreviewIcon className="size-4" style={{ color: form.color }} />
                        })()}
                      </div>
                      <span className="truncate text-xs font-semibold">{form.name || 'Nova Função'}</span>
                    </div>
                    <div className="space-y-0.5 p-2">
                      {previewModules.length === 0 ? (
                        <p className="px-2 py-4 text-center text-xs italic text-muted-foreground">
                          Nenhum módulo ativo
                        </p>
                      ) : (
                        previewModules.map((mod) => (
                          <div
                            key={mod.key}
                            className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground"
                          >
                            <mod.icon className="size-3.5" />
                            <span>{mod.label}</span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </section>

                {/* Action buttons */}
                <div className="flex items-center gap-3 border-t border-border pt-4">
                  <Button
                    onClick={handleSave}
                    disabled={!form.name.trim() || isSaving}
                    className="gap-2 bg-emerald-600 hover:bg-emerald-700"
                  >
                    {isSaving && <Loader2 className="size-4 animate-spin" />}
                    Salvar
                  </Button>
                  <Button variant="outline" onClick={handleCancel}>
                    Cancelar
                  </Button>

                  {!isCreating && !isSystem && selectedId && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          className="ml-auto gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="size-4" />
                          Deletar
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Deletar função</AlertDialogTitle>
                          <AlertDialogDescription>
                            Tem certeza que deseja remover a função "{selectedRole?.name}"?
                            Membros com esta função perderão suas permissões.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            {deleteRole.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
                            Confirmar exclusão
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </div>
            </ScrollArea>
          )}
        </div>
      </div>
    </div>
  )
}
