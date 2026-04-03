import { useQuery } from '@tanstack/react-query'
import { startOfMonth, subDays, format } from 'date-fns'
import { supabase } from '@/lib/supabase'
import { useRealtimeQuery } from '@/hooks/realtime/useRealtimeQuery'
import {
  MOCK_DASHBOARD_STATS,
  MOCK_PROJECTS,
  MOCK_DELIVERABLES,
  MOCK_ACTIVITY,
  MOCK_LEAD_STAGES,
  MOCK_LEADS,
} from '@/lib/mock-data'
import type { Tables } from '@/lib/supabase'

export interface DashboardStats {
  activeProjects: number
  monthlyRevenue: number
  newLeads: number
  overdueTasks: number
}

export function useAdminStats() {
  return useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: async (): Promise<DashboardStats> => {
      const today = new Date()
      const monthStart = format(startOfMonth(today), 'yyyy-MM-dd')
      const sevenDaysAgo = format(subDays(today, 7), 'yyyy-MM-dd')
      const todayStr = format(today, 'yyyy-MM-dd')

      const [projectsRes, revenueRes, leadsRes, overdueRes] = await Promise.all([
        supabase.from('projects').select('id', { count: 'exact', head: true }).eq('status', 'em_andamento'),
        supabase.from('financial_transactions').select('amount').eq('type', 'income').gte('date', monthStart),
        supabase.from('leads').select('id', { count: 'exact', head: true }).gte('created_at', sevenDaysAgo),
        supabase.from('tasks').select('id', { count: 'exact', head: true }).lt('due_date', todayStr).is('completed_at', null),
      ])

      const revenue = (revenueRes.data ?? []).reduce((sum, t) => sum + (t.amount ?? 0), 0)
      const stats: DashboardStats = {
        activeProjects: projectsRes.count ?? 0,
        monthlyRevenue: revenue,
        newLeads: leadsRes.count ?? 0,
        overdueTasks: overdueRes.count ?? 0,
      }

      const isEmpty = stats.activeProjects === 0 && stats.monthlyRevenue === 0
      return isEmpty ? MOCK_DASHBOARD_STATS : stats
    },
    refetchInterval: 60_000,
  })
}

export interface ActiveProject extends Tables<'projects'> {
  partner: { name: string } | null
  members: { user_id: string }[]
}

export function useActiveProjects() {
  return useQuery({
    queryKey: ['admin-active-projects'],
    queryFn: async (): Promise<ActiveProject[]> => {
      const { data, error } = await supabase
        .from('projects')
        .select('*, partner:partners(name), members:project_members(user_id)')
        .eq('status', 'em_andamento')
        .order('deadline', { ascending: true })
        .limit(8)

      if (error) throw error
      if (data && data.length > 0) return data as ActiveProject[]
      return MOCK_PROJECTS.filter(p => p.status === 'em_andamento') as unknown as ActiveProject[]
    },
  })
}

export interface PendingDeliverable extends Tables<'project_deliverables'> {
  project: { name: string; partner_id: string | null } | null
}

export function usePendingDeliverables() {
  return useRealtimeQuery<PendingDeliverable>(
    ['admin-pending-deliverables'],
    async () => {
      const { data, error } = await supabase
        .from('project_deliverables')
        .select('*, project:projects(name, partner_id)')
        .eq('status', 'in_review')
        .order('due_date', { ascending: true })
        .limit(10)

      if (error) throw error
      if (data && data.length > 0) return data as PendingDeliverable[]
      return MOCK_DELIVERABLES as unknown as PendingDeliverable[]
    },
    { table: 'project_deliverables', channel: 'admin-pending-deliverables' },
  )
}

export interface ActivityItem extends Tables<'task_activity'> {
  task: { title: string } | null
}

export function useRecentActivity() {
  return useRealtimeQuery<ActivityItem>(
    ['admin-recent-activity'],
    async () => {
      const { data, error } = await supabase
        .from('task_activity')
        .select('*, task:tasks(title)')
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error
      if (data && data.length > 0) return data as ActivityItem[]
      return MOCK_ACTIVITY as unknown as ActivityItem[]
    },
    { table: 'task_activity', channel: 'admin-recent-activity' },
  )
}

export type LeadStage = Tables<'lead_stages'>

export interface LeadWithStage extends Tables<'leads'> {
  stage: LeadStage | null
}

export function useLeadStages() {
  return useQuery({
    queryKey: ['lead-stages'],
    queryFn: async (): Promise<LeadStage[]> => {
      const { data, error } = await supabase
        .from('lead_stages')
        .select('*')
        .order('position')

      if (error) throw error
      if (data && data.length > 0) return data
      return MOCK_LEAD_STAGES as unknown as LeadStage[]
    },
  })
}

export function useLeadsPipeline() {
  return useQuery({
    queryKey: ['admin-leads-pipeline'],
    queryFn: async (): Promise<LeadWithStage[]> => {
      const { data, error } = await supabase
        .from('leads')
        .select('*, stage:lead_stages(*)')
        .order('position', { ascending: true })

      if (error) throw error
      if (data && data.length > 0) return data as LeadWithStage[]
      return MOCK_LEADS as unknown as LeadWithStage[]
    },
  })
}
