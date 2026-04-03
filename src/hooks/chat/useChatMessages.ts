import { useCallback, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useRealtimeQuery } from '@/hooks/realtime/useRealtimeQuery'
import type { Tables } from '@/lib/supabase'

export interface ChatMessage extends Tables<'chat_messages'> {
  reply_to: { id: string; content: string; user_id: string } | null
}

const PAGE_SIZE = 50

export function useChatMessages(channelId: string | null) {
  const [loadedAll, setLoadedAll] = useState(false)
  const queryClient = useQueryClient()

  const queryKey = ['chat-messages', channelId]

  const query = useRealtimeQuery<ChatMessage>(
    queryKey,
    async () => {
      if (!channelId) return []

      const { data, error } = await supabase
        .from('chat_messages')
        .select('*, reply_to:chat_messages!chat_messages_reply_to_id_fkey(id, content, user_id)')
        .eq('channel_id', channelId)
        .order('created_at', { ascending: false })
        .limit(PAGE_SIZE)

      if (error) throw error
      return ((data ?? []) as ChatMessage[]).reverse()
    },
    {
      table: 'chat_messages',
      filter: channelId ? `channel_id=eq.${channelId}` : '',
      channel: `chat:${channelId ?? 'none'}`,
    },
  )

  const loadMore = useCallback(async () => {
    if (!channelId || loadedAll) return

    const current = queryClient.getQueryData<ChatMessage[]>(queryKey) ?? []
    const oldest = current[0]?.created_at

    if (!oldest) return

    const { data } = await supabase
      .from('chat_messages')
      .select('*, reply_to:chat_messages!chat_messages_reply_to_id_fkey(id, content, user_id)')
      .eq('channel_id', channelId)
      .lt('created_at', oldest)
      .order('created_at', { ascending: false })
      .limit(PAGE_SIZE)

    const older = ((data ?? []) as ChatMessage[]).reverse()

    if (older.length < PAGE_SIZE) setLoadedAll(true)

    if (older.length > 0) {
      queryClient.setQueryData<ChatMessage[]>(queryKey, (prev) =>
        prev ? [...older, ...prev] : older,
      )
    }
  }, [channelId, loadedAll, queryClient, queryKey])

  return { ...query, loadMore, loadedAll }
}
