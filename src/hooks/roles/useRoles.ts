import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/supabase'
import type { Database } from '@/types/database.types'

export type Role = Tables<'custom_roles'>
type RoleInsert = Database['public']['Tables']['custom_roles']['Insert']
type RoleUpdate = Database['public']['Tables']['custom_roles']['Update']

const ROLES_KEY = ['roles']

export function useRoles() {
  return useQuery({
    queryKey: ROLES_KEY,
    queryFn: async (): Promise<Role[]> => {
      const { data, error } = await supabase
        .from('custom_roles')
        .select('*')
        .order('is_system', { ascending: false })
        .order('name')

      if (error) throw error
      return data ?? []
    },
  })
}

export function useRoleUserCounts() {
  return useQuery({
    queryKey: ['role-user-counts'],
    queryFn: async (): Promise<Record<string, number>> => {
      const { data, error } = await supabase
        .from('workspace_members')
        .select('role_id')

      if (error) throw error

      const counts: Record<string, number> = {}
      for (const member of data ?? []) {
        counts[member.role_id] = (counts[member.role_id] ?? 0) + 1
      }
      return counts
    },
  })
}

export function useCreateRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: RoleInsert) => {
      const { data, error } = await supabase
        .from('custom_roles')
        .insert(input)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      toast.success('Função criada com sucesso')
      queryClient.invalidateQueries({ queryKey: ROLES_KEY })
    },
    onError: () => {
      toast.error('Erro ao criar função')
    },
  })
}

export function useUpdateRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, ...updates }: RoleUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from('custom_roles')
        .update(updates)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      toast.success('Função atualizada')
      queryClient.invalidateQueries({ queryKey: ROLES_KEY })
    },
    onError: () => {
      toast.error('Erro ao atualizar função')
    },
  })
}

export function useDeleteRole() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (roleId: string) => {
      const { data: role } = await supabase
        .from('custom_roles')
        .select('is_system')
        .eq('id', roleId)
        .single()

      if (role?.is_system) {
        throw new Error('Não é possível deletar uma role de sistema')
      }

      const { error } = await supabase
        .from('custom_roles')
        .delete()
        .eq('id', roleId)

      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Função removida')
      queryClient.invalidateQueries({ queryKey: ROLES_KEY })
      queryClient.invalidateQueries({ queryKey: ['role-user-counts'] })
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Erro ao deletar função')
    },
  })
}
