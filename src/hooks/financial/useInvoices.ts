import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import type { Tables } from '@/lib/supabase'

export interface Invoice extends Tables<'invoices'> {
  project: { name: string } | null
  partner: { name: string; company: string | null } | null
}

export interface InvoiceItem {
  description: string
  quantity: number
  unitPrice: number
  total: number
}

const INVOICES_KEY = ['invoices']

export function useInvoices() {
  return useQuery({
    queryKey: INVOICES_KEY,
    queryFn: async (): Promise<Invoice[]> => {
      const { data, error } = await supabase
        .from('invoices')
        .select('*, project:projects(name), partner:partners(name, company)')
        .order('issue_date', { ascending: false })

      if (error) throw error
      return (data ?? []) as Invoice[]
    },
  })
}

async function generateInvoiceNumber(): Promise<string> {
  const { data } = await supabase
    .from('invoices')
    .select('number')
    .order('created_at', { ascending: false })
    .limit(1)

  const last = data?.[0]?.number
  if (!last) return 'INV-0001'

  const match = last.match(/INV-(\d+)/)
  const num = match ? parseInt(match[1], 10) + 1 : 1
  return `INV-${String(num).padStart(4, '0')}`
}

interface CreateInvoiceInput {
  projectId: string | null
  partnerId: string | null
  issueDate: string
  dueDate: string
  items: InvoiceItem[]
  notes: string
  currency: string
}

export function useCreateInvoice() {
  const queryClient = useQueryClient()
  const { session } = useSession()

  return useMutation({
    mutationFn: async (input: CreateInvoiceInput) => {
      const number = await generateInvoiceNumber()
      const amount = input.items.reduce((s, item) => s + item.total, 0)

      const { data, error } = await supabase
        .from('invoices')
        .insert({
          number,
          amount,
          currency: input.currency || 'BRL',
          project_id: input.projectId,
          partner_id: input.partnerId,
          issue_date: input.issueDate,
          due_date: input.dueDate,
          items: input.items as unknown as Record<string, unknown>[],
          notes: input.notes || null,
          status: 'draft',
          created_by: session?.user.id ?? '',
        })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      toast.success('Fatura criada')
      queryClient.invalidateQueries({ queryKey: INVOICES_KEY })
    },
    onError: () => {
      toast.error('Erro ao criar fatura')
    },
  })
}

export function useUpdateInvoiceStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from('invoices')
        .update({ status })
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Status atualizado')
      queryClient.invalidateQueries({ queryKey: INVOICES_KEY })
      queryClient.invalidateQueries({ queryKey: ['financial-overview'] })
    },
    onError: () => {
      toast.error('Erro ao atualizar status')
    },
  })
}

export function useSendInvoiceEmail() {
  return useMutation({
    mutationFn: async (invoiceId: string) => {
      const { error } = await supabase.functions.invoke('send-invoice-email', {
        body: { invoiceId },
      })
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Fatura enviada por email')
    },
    onError: () => {
      toast.error('Erro ao enviar email')
    },
  })
}

export function useDeleteInvoice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('invoices')
        .delete()
        .eq('id', id)

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Fatura removida')
      queryClient.invalidateQueries({ queryKey: INVOICES_KEY })
    },
    onError: () => {
      toast.error('Erro ao remover fatura')
    },
  })
}
