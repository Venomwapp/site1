import { useQuery } from '@tanstack/react-query'
import { startOfMonth, subMonths, format } from 'date-fns'
import { supabase } from '@/lib/supabase'

export interface FinancialOverview {
  monthlyRevenue: number
  monthlyExpenses: number
  balance: number
  expectedRevenue: number
}

export interface MonthlyData {
  month: string
  revenue: number
  expenses: number
}

export interface CategoryBreakdown {
  name: string
  color: string
  amount: number
}

export function useFinancialOverview() {
  return useQuery({
    queryKey: ['financial-overview'],
    queryFn: async (): Promise<FinancialOverview> => {
      const monthStart = format(startOfMonth(new Date()), 'yyyy-MM-dd')

      const [incomeRes, expenseRes, expectedRes] = await Promise.all([
        supabase
          .from('financial_transactions')
          .select('amount')
          .eq('type', 'income')
          .gte('date', monthStart),

        supabase
          .from('financial_transactions')
          .select('amount')
          .eq('type', 'expense')
          .gte('date', monthStart),

        supabase
          .from('invoices')
          .select('amount')
          .eq('status', 'sent'),
      ])

      const monthlyRevenue = (incomeRes.data ?? []).reduce((s, t) => s + t.amount, 0)
      const monthlyExpenses = (expenseRes.data ?? []).reduce((s, t) => s + t.amount, 0)
      const expectedRevenue = (expectedRes.data ?? []).reduce((s, i) => s + i.amount, 0)

      return {
        monthlyRevenue,
        monthlyExpenses,
        balance: monthlyRevenue - monthlyExpenses,
        expectedRevenue,
      }
    },
    refetchInterval: 60_000,
  })
}

export function useMonthlyChart() {
  return useQuery({
    queryKey: ['financial-monthly-chart'],
    queryFn: async (): Promise<MonthlyData[]> => {
      const now = new Date()
      const sixMonthsAgo = format(startOfMonth(subMonths(now, 5)), 'yyyy-MM-dd')

      const { data, error } = await supabase
        .from('financial_transactions')
        .select('amount, type, date')
        .gte('date', sixMonthsAgo)

      if (error) throw error

      const months = new Map<string, { revenue: number; expenses: number }>()

      for (let i = 5; i >= 0; i--) {
        const key = format(subMonths(now, i), 'yyyy-MM')
        months.set(key, { revenue: 0, expenses: 0 })
      }

      for (const tx of data ?? []) {
        const key = tx.date.slice(0, 7)
        const entry = months.get(key)
        if (!entry) continue
        if (tx.type === 'income') entry.revenue += tx.amount
        else entry.expenses += tx.amount
      }

      return Array.from(months.entries()).map(([month, vals]) => ({
        month: format(new Date(month + '-01'), 'MMM'),
        ...vals,
      }))
    },
  })
}

export function useExpensesByCategory() {
  return useQuery({
    queryKey: ['financial-expenses-by-category'],
    queryFn: async (): Promise<CategoryBreakdown[]> => {
      const monthStart = format(startOfMonth(new Date()), 'yyyy-MM-dd')

      const { data, error } = await supabase
        .from('financial_transactions')
        .select('amount, category:financial_categories(name, color)')
        .eq('type', 'expense')
        .gte('date', monthStart)

      if (error) throw error

      const map = new Map<string, { name: string; color: string; amount: number }>()
      for (const tx of data ?? []) {
        const cat = tx.category as { name: string; color: string } | null
        const name = cat?.name ?? 'Sem categoria'
        const color = cat?.color ?? '#6b7280'
        const entry = map.get(name) ?? { name, color, amount: 0 }
        entry.amount += tx.amount
        map.set(name, entry)
      }

      return Array.from(map.values()).sort((a, b) => b.amount - a.amount)
    },
  })
}
