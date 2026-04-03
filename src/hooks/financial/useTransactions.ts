import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import type { Tables } from '@/lib/supabase'
import type { Database } from '@/types/database.types'

type FinancialCategory = Tables<'financial_categories'>

export interface Transaction extends Tables<'financial_transactions'> {
  category: FinancialCategory | null
  project: { name: string } | null
}

type TransactionInsert = Database['public']['Tables']['financial_transactions']['Insert']

export interface TransactionFilters {
  dateFrom?: string
  dateTo?: string
  type?: 'income' | 'expense'
  categoryId?: string
  projectId?: string
}

const TX_KEY = ['financial-transactions']

export function useTransactions(filters?: TransactionFilters) {
  return useQuery({
    queryKey: [...TX_KEY, filters],
    queryFn: async (): Promise<Transaction[]> => {
      let query = supabase
        .from('financial_transactions')
        .select('*, category:financial_categories(*), project:projects(name)')
        .order('date', { ascending: false })

      if (filters?.dateFrom) query = query.gte('date', filters.dateFrom)
      if (filters?.dateTo) query = query.lte('date', filters.dateTo)
      if (filters?.type) query = query.eq('type', filters.type)
      if (filters?.categoryId) query = query.eq('category_id', filters.categoryId)
      if (filters?.projectId) query = query.eq('project_id', filters.projectId)

      const { data, error } = await query.limit(200)
      if (error) throw error
      return (data ?? []) as Transaction[]
    },
  })
}

export function useRecentTransactions(limit = 5) {
  return useQuery({
    queryKey: ['financial-recent-transactions', limit],
    queryFn: async (): Promise<Transaction[]> => {
      const { data, error } = await supabase
        .from('financial_transactions')
        .select('*, category:financial_categories(*), project:projects(name)')
        .order('date', { ascending: false })
        .limit(limit)

      if (error) throw error
      return (data ?? []) as Transaction[]
    },
  })
}

export function useCreateTransaction() {
  const queryClient = useQueryClient()
  const { session } = useSession()

  return useMutation({
    mutationFn: async (input: Omit<TransactionInsert, 'created_by'>) => {
      const { data, error } = await supabase
        .from('financial_transactions')
        .insert({ ...input, created_by: session?.user.id ?? '' })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      toast.success('Transação registrada')
      queryClient.invalidateQueries({ queryKey: TX_KEY })
      queryClient.invalidateQueries({ queryKey: ['financial-overview'] })
      queryClient.invalidateQueries({ queryKey: ['financial-monthly-chart'] })
      queryClient.invalidateQueries({ queryKey: ['financial-expenses-by-category'] })
      queryClient.invalidateQueries({ queryKey: ['financial-recent-transactions'] })
      queryClient.invalidateQueries({ queryKey: ['financial-project-summary'] })
    },
    onError: () => {
      toast.error('Erro ao registrar transação')
    },
  })
}

export function useFinancialCategories() {
  return useQuery({
    queryKey: ['financial-categories'],
    queryFn: async (): Promise<FinancialCategory[]> => {
      const { data, error } = await supabase
        .from('financial_categories')
        .select('*')
        .order('name')

      if (error) throw error
      return data ?? []
    },
  })
}

export interface ProjectFinancialSummary {
  id: string
  name: string
  contractValue: number
  totalReceived: number
  pending: number
  percentReceived: number
}

export function useProjectFinancialSummary() {
  return useQuery({
    queryKey: ['financial-project-summary'],
    queryFn: async (): Promise<ProjectFinancialSummary[]> => {
      const { data: projects, error: pErr } = await supabase
        .from('projects')
        .select('id, name, contract_value')
        .not('contract_value', 'is', null)
        .order('name')

      if (pErr) throw pErr

      const { data: txs, error: tErr } = await supabase
        .from('financial_transactions')
        .select('project_id, amount')
        .eq('type', 'income')
        .not('project_id', 'is', null)

      if (tErr) throw tErr

      const receivedMap = new Map<string, number>()
      for (const tx of txs ?? []) {
        if (tx.project_id) {
          receivedMap.set(tx.project_id, (receivedMap.get(tx.project_id) ?? 0) + tx.amount)
        }
      }

      return (projects ?? [])
        .filter((p) => p.contract_value && p.contract_value > 0)
        .map((p) => {
          const contract = p.contract_value ?? 0
          const received = receivedMap.get(p.id) ?? 0
          return {
            id: p.id,
            name: p.name,
            contractValue: contract,
            totalReceived: received,
            pending: contract - received,
            percentReceived: contract > 0 ? Math.round((received / contract) * 100) : 0,
          }
        })
    },
  })
}
