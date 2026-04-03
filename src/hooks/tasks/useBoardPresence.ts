import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'

interface PresenceUser {
  userId: string
  email: string
  avatarUrl: string | null
}

export function useBoardPresence(boardId: string | undefined) {
  const { session } = useSession()
  const [users, setUsers] = useState<PresenceUser[]>([])

  useEffect(() => {
    if (!boardId || !session) return

    const channel = supabase.channel(`board-presence:${boardId}`, {
      config: { presence: { key: session.user.id } },
    })

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState<{
          userId: string
          email: string
          avatarUrl: string | null
        }>()

        const present: PresenceUser[] = Object.values(state)
          .flat()
          .map((p) => ({
            userId: p.userId,
            email: p.email,
            avatarUrl: p.avatarUrl,
          }))
          .filter((u) => u.userId !== session.user.id)

        setUsers(present)
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            userId: session.user.id,
            email: session.user.email ?? '',
            avatarUrl: session.user.user_metadata?.avatar_url ?? null,
          })
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [boardId, session])

  return users
}
