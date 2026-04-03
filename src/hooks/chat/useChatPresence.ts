import { useEffect, useMemo, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'

interface PresenceUser {
  userId: string
  isTyping: boolean
}

export function useChatPresence(channelId: string | null) {
  const { session } = useSession()
  const userId = session?.user.id
  const [presenceState, setPresenceState] = useState<Record<string, PresenceUser[]>>({})
  const [channel, setChannel] = useState<ReturnType<typeof supabase.channel> | null>(null)

  useEffect(() => {
    if (!channelId || !userId) return

    const ch = supabase.channel(`chat-presence:${channelId}`)

    ch.on('presence', { event: 'sync' }, () => {
      const state = ch.presenceState<PresenceUser>()
      setPresenceState(state)
    })

    ch.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await ch.track({ userId, isTyping: false })
      }
    })

    setChannel(ch)

    return () => {
      supabase.removeChannel(ch)
      setChannel(null)
    }
  }, [channelId, userId])

  const onlineUsers = useMemo(() => {
    const users = new Set<string>()
    for (const presences of Object.values(presenceState)) {
      for (const p of presences) {
        users.add(p.userId)
      }
    }
    return Array.from(users)
  }, [presenceState])

  const typingUsers = useMemo(() => {
    const users: string[] = []
    for (const presences of Object.values(presenceState)) {
      for (const p of presences) {
        if (p.isTyping && p.userId !== userId) users.push(p.userId)
      }
    }
    return users
  }, [presenceState, userId])

  const setTyping = useCallback(
    async (isTyping: boolean) => {
      if (!channel || !userId) return
      await channel.track({ userId, isTyping })
    },
    [channel, userId],
  )

  return { onlineUsers, typingUsers, setTyping }
}
