import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { format, isPast } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Plus,
  Loader2,
  FileText,
  Send,
  Download,
  CheckCircle,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { supabase } from '@/lib/supabase'
import {
  useInvoices,
  useCreateInvoice,
  useUpdateInvoiceStatus,
  useSendInvoiceEmail,
  useDeleteInvoice,
  type Invoice,
  type InvoiceItem,
} from '@/hooks/financial/useInvoices'

const BRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  draft: { label: 'Rascunho', className: 'bg-gray-500/15 text-gray-400' },
  sent: { label: 'Enviada', className: 'bg-sky-500/15 text-sky-400' },
  paid: { label: 'Paga', className: 'bg-emerald-500/15 text-emerald-400' },
  overdue: { label: 'Vencida', className: 'bg-red-500/15 text-red-400' },
  cancelled: { label: 'Cancelada', className: 'bg-gray-500/15 text-gray-400' },
}

function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted ${className ?? ''}`} />
}

function useProjectsList() {
  return useQuery({
    queryKey: ['projects-list-simple'],
    queryFn: async () => {
      const { data } = await supabase
        .from('projects')
        .select('id, name, partner_id')
        .order('name')
      return data ?? []
    },
  })
}

function usePartnersList() {
  return useQuery({
    queryKey: ['partners-list-simple'],
    queryFn: async () => {
      const { data } = await supabase
        .from('partners')
        .select('id, name, company')
        .order('name')
      return data ?? []
    },
  })
}

export function AdminInvoicesPage() {
  const { data: invoices = [], isLoading } = useInvoices()
  const updateStatus = useUpdateInvoiceStatus()
  const sendEmail = useSendInvoiceEmail()
  const deleteInvoice = useDeleteInvoice()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return invoices
    return invoices.filter((inv) => {
      if (statusFilter === 'overdue') {
        return inv.status === 'sent' && isPast(new Date(inv.due_date))
      }
      return inv.status === statusFilter
    })
  }, [invoices, statusFilter])

  function getEffectiveStatus(inv: Invoice): string {
    if (inv.status === 'sent' && isPast(new Date(inv.due_date))) return 'overdue'
    return inv.status ?? 'draft'
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1200px] space-y-4">
        <Skeleton className="h-10 w-48" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold">Faturas</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Gerencie faturas, envie por email e acompanhe pagamentos.
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="size-4" />
          Nova fatura
        </Button>
      </div>

      {/* Status filter */}
      <div className="mb-4 flex gap-2">
        {[
          { value: 'all', label: 'Todas' },
          { value: 'draft', label: 'Rascunho' },
          { value: 'sent', label: 'Enviadas' },
          { value: 'paid', label: 'Pagas' },
          { value: 'overdue', label: 'Vencidas' },
        ].map((opt) => (
          <button
            key={opt.value}
            onClick={() => setStatusFilter(opt.value)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
              statusFilter === opt.value
                ? 'border-primary/30 bg-primary/10 text-primary'
                : 'border-border text-muted-foreground hover:border-primary/20'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border">
          <p className="text-sm text-muted-foreground">Nenhuma fatura encontrada.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Número
                </th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">
                  Projeto
                </th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground md:table-cell">
                  Parceiro
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Status
                </th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground lg:table-cell">
                  Emissão
                </th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">
                  Vencimento
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Valor
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((inv) => {
                const effectiveStatus = getEffectiveStatus(inv)
                const statusCfg = STATUS_CONFIG[effectiveStatus] ?? STATUS_CONFIG.draft

                return (
                  <tr key={inv.id} className="transition-colors hover:bg-muted/20">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <FileText className="size-4 text-muted-foreground" />
                        <span className="text-sm font-medium">{inv.number}</span>
                      </div>
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <span className="text-sm text-muted-foreground">
                        {inv.project?.name ?? '—'}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                      <span className="text-sm text-muted-foreground">
                        {inv.partner?.name ?? '—'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={`border-0 text-xs ${statusCfg.className}`}>
                        {statusCfg.label}
                      </Badge>
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(inv.issue_date), 'dd/MM/yy')}
                      </span>
                    </td>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <span
                        className={`text-xs ${
                          effectiveStatus === 'overdue'
                            ? 'font-medium text-red-400'
                            : 'text-muted-foreground'
                        }`}
                      >
                        {format(new Date(inv.due_date), 'dd/MM/yy')}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-heading text-sm font-bold">
                        {BRL.format(inv.amount)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {inv.status === 'draft' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 gap-1 text-xs"
                            onClick={() =>
                              updateStatus.mutate({ id: inv.id, status: 'sent' })
                            }
                            disabled={updateStatus.isPending}
                          >
                            <Send className="size-3" />
                            <span className="hidden xl:inline">Enviar</span>
                          </Button>
                        )}
                        {(inv.status === 'sent' || effectiveStatus === 'overdue') && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 gap-1 text-xs text-emerald-400"
                              onClick={() =>
                                updateStatus.mutate({ id: inv.id, status: 'paid' })
                              }
                              disabled={updateStatus.isPending}
                            >
                              <CheckCircle className="size-3" />
                              <span className="hidden xl:inline">Paga</span>
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 gap-1 text-xs"
                              onClick={() => sendEmail.mutate(inv.id)}
                              disabled={sendEmail.isPending}
                            >
                              <Send className="size-3" />
                              <span className="hidden xl:inline">Email</span>
                            </Button>
                          </>
                        )}
                        {inv.pdf_url && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs"
                            asChild
                          >
                            <a
                              href={inv.pdf_url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Download className="size-3" />
                            </a>
                          </Button>
                        )}
                        {inv.status === 'draft' && (
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 text-xs text-destructive hover:text-destructive"
                              >
                                <Trash2 className="size-3" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Deletar fatura</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Tem certeza que deseja remover a fatura {inv.number}?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteInvoice.mutate(inv.id)}
                                  className="bg-destructive text-destructive-foreground"
                                >
                                  Confirmar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <NewInvoiceDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}

/* ─── New invoice dialog ─── */

const EMPTY_ITEM: InvoiceItem = { description: '', quantity: 1, unitPrice: 0, total: 0 }

function NewInvoiceDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { data: projects = [] } = useProjectsList()
  const { data: partners = [] } = usePartnersList()
  const createInvoice = useCreateInvoice()

  const [projectId, setProjectId] = useState('')
  const [partnerId, setPartnerId] = useState('')
  const [issueDate, setIssueDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [dueDate, setDueDate] = useState('')
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState<InvoiceItem[]>([{ ...EMPTY_ITEM }])

  const total = useMemo(
    () => items.reduce((s, i) => s + i.total, 0),
    [items],
  )

  function updateItem(index: number, field: keyof InvoiceItem, value: string | number) {
    setItems((prev) => {
      const next = [...prev]
      const item = { ...next[index] }

      if (field === 'description') item.description = value as string
      else if (field === 'quantity') item.quantity = Number(value) || 0
      else if (field === 'unitPrice') item.unitPrice = Number(value) || 0

      item.total = item.quantity * item.unitPrice
      next[index] = item
      return next
    })
  }

  function addItem() {
    setItems((prev) => [...prev, { ...EMPTY_ITEM }])
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  function handleSubmit() {
    if (!dueDate || items.length === 0 || total === 0) return
    createInvoice.mutate(
      {
        projectId: projectId || null,
        partnerId: partnerId || null,
        issueDate,
        dueDate,
        items,
        notes,
        currency: 'BRL',
      },
      {
        onSuccess: () => {
          setProjectId('')
          setPartnerId('')
          setDueDate('')
          setNotes('')
          setItems([{ ...EMPTY_ITEM }])
          onOpenChange(false)
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Nova fatura</DialogTitle>
        </DialogHeader>
        <div className="space-y-5 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Projeto</Label>
              <Select value={projectId} onValueChange={setProjectId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {projects.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Parceiro</Label>
              <Select value={partnerId} onValueChange={setPartnerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {partners.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} {p.company ? `(${p.company})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Data de emissão</Label>
              <Input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Data de vencimento *</Label>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
          </div>

          {/* Line items */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Itens
              </Label>
              <Button
                variant="ghost"
                size="sm"
                onClick={addItem}
                className="h-7 gap-1 text-xs"
              >
                <Plus className="size-3" /> Adicionar
              </Button>
            </div>

            <div className="space-y-2">
              {/* Header */}
              <div className="grid grid-cols-[1fr_80px_100px_90px_32px] gap-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                <span>Descrição</span>
                <span>Qtd</span>
                <span>Valor un.</span>
                <span className="text-right">Total</span>
                <span />
              </div>
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-[1fr_80px_100px_90px_32px] items-center gap-2"
                >
                  <Input
                    value={item.description}
                    onChange={(e) => updateItem(idx, 'description', e.target.value)}
                    placeholder="Descrição do item"
                    className="h-8 text-sm"
                  />
                  <Input
                    type="number"
                    value={item.quantity || ''}
                    onChange={(e) => updateItem(idx, 'quantity', e.target.value)}
                    className="h-8 text-sm"
                    min={1}
                  />
                  <Input
                    type="number"
                    step="0.01"
                    value={item.unitPrice || ''}
                    onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                    className="h-8 text-sm"
                  />
                  <span className="text-right text-sm font-medium">
                    {BRL.format(item.total)}
                  </span>
                  {items.length > 1 && (
                    <button
                      onClick={() => removeItem(idx)}
                      className="flex size-8 items-center justify-center rounded text-muted-foreground hover:text-destructive"
                    >
                      <X className="size-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Total */}
            <div className="mt-3 flex items-center justify-end gap-4 border-t border-border pt-3">
              <span className="text-sm font-semibold text-muted-foreground">Total:</span>
              <span className="font-heading text-lg font-bold">{BRL.format(total)}</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Notas</Label>
            <Textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observações adicionais..."
              rows={2}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!dueDate || total === 0 || createInvoice.isPending}
            className="gap-2 bg-emerald-600 hover:bg-emerald-700"
          >
            {createInvoice.isPending && <Loader2 className="size-4 animate-spin" />}
            Criar fatura
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
