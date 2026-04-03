import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import { useRealtimeQuery } from '@/hooks/realtime/useRealtimeQuery'
import type { Tables } from '@/lib/supabase'

type Notification = Tables<'notifications'>

export function useNotifications() {
  const { session } = useSession()
  const userId = session?.user.id

  const query = useRealtimeQuery<Notification>(
    ['notifications', userId],
    async () => {
      if (!userId) return []
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .is('read_at', null)
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) throw error
      return data
    },
    {
      table: 'notifications',
      filter: userId ? `user_id=eq.${userId}` : '',
      channel: `notifications:${userId ?? 'anon'}`,
    },
  )

  return {
    ...query,
    unreadCount: query.data?.length ?? 0,
  }
}
