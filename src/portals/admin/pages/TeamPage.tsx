import { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format, formatDistanceToNow, isPast } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { toast } from 'sonner'
import {
  Plus,
  Loader2,
  Mail,
  RotateCcw,
  XCircle,
  ChevronDown,
  Check,
  Clock,
  UserPlus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import { useRoles, type Role } from '@/hooks/roles/useRoles'
import { useAssignRole } from '@/hooks/roles/useAssignRole'
import type { Tables } from '@/lib/supabase'

/* ─── Types ─── */

interface MemberWithRole extends Tables<'workspace_members'> {
  role: Role | null
  email?: string
}

type Invite = Tables<'team_invites'> & {
  role: Role | null
}

/* ─── Hooks ─── */

function useTeamMembers() {
  return useQuery({
    queryKey: ['team-members'],
    queryFn: async (): Promise<MemberWithRole[]> => {
      const { data, error } = await supabase
        .from('workspace_members')
        .select('*, role:custom_roles(*)')
        .order('created_at', { ascending: true })

      if (error) throw error
      return (data ?? []) as MemberWithRole[]
    },
  })
}

function useTeamInvites() {
  return useQuery({
    queryKey: ['team-invites'],
    queryFn: async (): Promise<Invite[]> => {
      const { data, error } = await supabase
        .from('team_invites')
        .select('*, role:custom_roles(*)')
        .order('created_at', { ascending: false })

      if (error) throw error
      return (data ?? []) as Invite[]
    },
  })
}

function useCreateInvite() {
  const queryClient = useQueryClient()
  const { session } = useSession()

  return useMutation({
    mutationFn: async ({ email, roleId }: { email: string; roleId: string }) => {
      const userId = session?.user.id
      if (!userId) throw new Error('Não autenticado')

      const { data, error } = await supabase
        .from('team_invites')
        .insert({
          email,
          role_id: roleId,
          invited_by: userId,
        })
        .select()
        .single()

      if (error) throw error

      await supabase.functions.invoke('invite-team-member', {
        body: { inviteId: data.id, email },
      })

      return data
    },
    onSuccess: () => {
      toast.success('Convite enviado!')
      queryClient.invalidateQueries({ queryKey: ['team-invites'] })
    },
    onError: () => {
      toast.error('Erro ao enviar convite')
    },
  })
}

function useResendInvite() {
  return useMutation({
    mutationFn: async (invite: Invite) => {
      await supabase.functions.invoke('invite-team-member', {
        body: { inviteId: invite.id, email: invite.email },
      })
    },
    onSuccess: () => {
      toast.success('Convite reenviado')
    },
    onError: () => {
      toast.error('Erro ao reenviar convite')
    },
  })
}

function useCancelInvite() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (inviteId: string) => {
      const { error } = await supabase
        .from('team_invites')
        .update({ status: 'cancelled' })
        .eq('id', inviteId)

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Convite cancelado')
      queryClient.invalidateQueries({ queryKey: ['team-invites'] })
    },
    onError: () => {
      toast.error('Erro ao cancelar convite')
    },
  })
}

/* ─── Portal labels ─── */

const PORTAL_BADGE: Record<string, string> = {
  admin: 'bg-purple-500/15 text-purple-400',
  member: 'bg-sky-500/15 text-sky-400',
  partner: 'bg-emerald-500/15 text-emerald-400',
}

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  active: { label: 'Ativo', className: 'bg-emerald-500/15 text-emerald-400' },
  inactive: { label: 'Inativo', className: 'bg-gray-500/15 text-gray-400' },
  suspended: { label: 'Suspenso', className: 'bg-red-500/15 text-red-400' },
}

const INVITE_STATUS: Record<string, { label: string; className: string }> = {
  pending: { label: 'Pendente', className: 'bg-amber-500/15 text-amber-400' },
  accepted: { label: 'Aceito', className: 'bg-emerald-500/15 text-emerald-400' },
  expired: { label: 'Expirado', className: 'bg-gray-500/15 text-gray-400' },
  cancelled: { label: 'Cancelado', className: 'bg-red-500/15 text-red-400' },
}

/* ─── Page component ─── */

export function AdminTeamPage() {
  const { data: members = [], isLoading: loadingMembers } = useTeamMembers()
  const { data: invites = [], isLoading: loadingInvites } = useTeamInvites()
  const { data: roles = [] } = useRoles()
  const assignRole = useAssignRole()
  const [inviteOpen, setInviteOpen] = useState(false)

  const pendingInvites = useMemo(
    () => invites.filter((i) => i.status === 'pending'),
    [invites],
  )

  if (loadingMembers) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Equipe</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie membros, roles e convites do workspace.
          </p>
        </div>
        <Button onClick={() => setInviteOpen(true)} className="gap-2">
          <UserPlus className="size-4" />
          Convidar membro
        </Button>
      </div>

      <Tabs defaultValue="members">
        <TabsList>
          <TabsTrigger value="members">
            Membros ({members.length})
          </TabsTrigger>
          <TabsTrigger value="invites" className="gap-2">
            Convites pendentes
            {pendingInvites.length > 0 && (
              <Badge className="ml-1 size-5 justify-center rounded-full border-0 bg-primary/20 p-0 text-[10px] text-primary">
                {pendingInvites.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        {/* Members tab */}
        <TabsContent value="members" className="mt-4">
          <div className="overflow-hidden rounded-xl border border-border">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Membro
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Função
                  </th>
                  <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground md:table-cell">
                    Portal
                  </th>
                  <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">
                    Status
                  </th>
                  <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground lg:table-cell">
                    Último acesso
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {members.map((member) => (
                  <MemberRow
                    key={member.id}
                    member={member}
                    roles={roles}
                    onAssignRole={(roleId) =>
                      assignRole.mutate({ memberId: member.id, roleId })
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        {/* Invites tab */}
        <TabsContent value="invites" className="mt-4">
          <InvitesTable
            invites={invites}
            loading={loadingInvites}
          />
        </TabsContent>
      </Tabs>

      {/* Invite dialog */}
      <InviteDialog
        open={inviteOpen}
        onOpenChange={setInviteOpen}
        roles={roles}
      />
    </div>
  )
}

/* ─── Member row ─── */

function MemberRow({
  member,
  roles,
  onAssignRole,
}: {
  member: MemberWithRole
  roles: Role[]
  onAssignRole: (roleId: string) => void
}) {
  const [popoverOpen, setPopoverOpen] = useState(false)
  const initials = (member.user_id ?? 'U').slice(0, 2).toUpperCase()

  const compatibleRoles = roles.filter(
    (r) => r.portal_type === member.portal_type,
  )

  const status = STATUS_BADGE[member.status ?? 'active'] ?? STATUS_BADGE.active

  return (
    <tr className="transition-colors hover:bg-muted/20">
      <td className="px-4 py-3">
        <div className="flex items-center gap-3">
          <Avatar className="size-9">
            <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-medium">{member.user_id.slice(0, 8)}...</p>
            <p className="text-xs text-muted-foreground">{member.email ?? member.user_id}</p>
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
          <PopoverTrigger asChild>
            <button className="flex items-center gap-1.5 rounded-md transition-colors hover:bg-muted/50">
              <Badge
                className="cursor-pointer gap-1 border-0"
                style={{
                  backgroundColor: `${member.role?.color ?? '#666'}20`,
                  color: member.role?.color ?? '#666',
                }}
              >
                {member.role?.name ?? 'Sem função'}
                <ChevronDown className="size-3" />
              </Badge>
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-52 p-1" align="start">
            <p className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
              Trocar função
            </p>
            {compatibleRoles.map((role) => (
              <button
                key={role.id}
                onClick={() => {
                  onAssignRole(role.id)
                  setPopoverOpen(false)
                }}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted"
              >
                <div
                  className="size-3 rounded-full"
                  style={{ backgroundColor: role.color ?? '#666' }}
                />
                <span className="flex-1 text-left">{role.name}</span>
                {member.role_id === role.id && (
                  <Check className="size-3.5 text-primary" />
                )}
              </button>
            ))}
            {compatibleRoles.length === 0 && (
              <p className="px-2 py-3 text-center text-xs text-muted-foreground">
                Nenhuma função compatível
              </p>
            )}
          </PopoverContent>
        </Popover>
      </td>
      <td className="hidden px-4 py-3 md:table-cell">
        <Badge className={`border-0 text-xs ${PORTAL_BADGE[member.portal_type] ?? ''}`}>
          {member.portal_type}
        </Badge>
      </td>
      <td className="hidden px-4 py-3 sm:table-cell">
        <Badge className={`border-0 text-xs ${status.className}`}>
          {status.label}
        </Badge>
      </td>
      <td className="hidden px-4 py-3 lg:table-cell">
        <span className="text-xs text-muted-foreground">
          {member.joined_at
            ? formatDistanceToNow(new Date(member.joined_at), {
                addSuffix: true,
                locale: ptBR,
              })
            : '—'}
        </span>
      </td>
    </tr>
  )
}

/* ─── Invites table ─── */

function InvitesTable({
  invites,
  loading,
}: {
  invites: Invite[]
  loading: boolean
}) {
  const resend = useResendInvite()
  const cancel = useCancelInvite()

  if (loading) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    )
  }

  if (invites.length === 0) {
    return (
      <div className="flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-border text-center">
        <Mail className="mb-2 size-8 text-muted-foreground/30" />
        <p className="text-sm text-muted-foreground">Nenhum convite encontrado.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-muted/30">
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Email
            </th>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Função
            </th>
            <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">
              Status
            </th>
            <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground md:table-cell">
              Expira em
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Ações
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {invites.map((invite) => {
            const inviteStatus = INVITE_STATUS[invite.status ?? 'pending'] ?? INVITE_STATUS.pending
            const expired = isPast(new Date(invite.expires_at))
            const canAct = invite.status === 'pending' && !expired

            return (
              <tr key={invite.id} className="transition-colors hover:bg-muted/20">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Mail className="size-4 text-muted-foreground" />
                    <span className="text-sm">{invite.email}</span>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <Badge
                    className="border-0 text-xs"
                    style={{
                      backgroundColor: `${invite.role?.color ?? '#666'}20`,
                      color: invite.role?.color ?? '#666',
                    }}
                  >
                    {invite.role?.name ?? '—'}
                  </Badge>
                </td>
                <td className="hidden px-4 py-3 sm:table-cell">
                  <Badge className={`border-0 text-xs ${inviteStatus.className}`}>
                    {expired && invite.status === 'pending' ? 'Expirado' : inviteStatus.label}
                  </Badge>
                </td>
                <td className="hidden px-4 py-3 md:table-cell">
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="size-3" />
                    {format(new Date(invite.expires_at), "dd/MM/yy", { locale: ptBR })}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  {canAct && (
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => resend.mutate(invite)}
                        disabled={resend.isPending}
                        className="h-7 gap-1 text-xs"
                      >
                        <RotateCcw className="size-3" />
                        Reenviar
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => cancel.mutate(invite.id)}
                        disabled={cancel.isPending}
                        className="h-7 gap-1 text-xs text-destructive hover:text-destructive"
                      >
                        <XCircle className="size-3" />
                        Cancelar
                      </Button>
                    </div>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/* ─── Invite dialog ─── */

function InviteDialog({
  open,
  onOpenChange,
  roles,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  roles: Role[]
}) {
  const [email, setEmail] = useState('')
  const [roleId, setRoleId] = useState('')
  const createInvite = useCreateInvite()

  function handleSubmit() {
    if (!email.trim() || !roleId) return
    createInvite.mutate(
      { email: email.trim(), roleId },
      {
        onSuccess: () => {
          setEmail('')
          setRoleId('')
          onOpenChange(false)
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Convidar membro</DialogTitle>
          <DialogDescription>
            Envie um convite por email para adicionar um novo membro ao workspace.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label htmlFor="invite-email">Email</Label>
            <Input
              id="invite-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="membro@exemplo.com"
            />
          </div>
          <div className="space-y-2">
            <Label>Função</Label>
            <Select value={roleId} onValueChange={setRoleId}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione uma função" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={role.id}>
                    <div className="flex items-center gap-2">
                      <div
                        className="size-2.5 rounded-full"
                        style={{ backgroundColor: role.color ?? '#666' }}
                      />
                      <span>{role.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({role.portal_type})
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!email.trim() || !roleId || createInvite.isPending}
            className="gap-2"
          >
            {createInvite.isPending && <Loader2 className="size-4 animate-spin" />}
            Enviar convite
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
