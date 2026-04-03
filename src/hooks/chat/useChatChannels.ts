import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import type { Tables } from '@/lib/supabase'

type Channel = Tables<'chat_channels'>
type Member = Tables<'chat_channel_members'>

export interface ChatChannel extends Channel {
  membership: Member
  unreadCount: number
  members: { user_id: string }[]
  project: { name: string } | null
}

export interface GroupedChannels {
  dms: ChatChannel[]
  projectChannels: ChatChannel[]
  otherChannels: ChatChannel[]
}

export function useChatChannels() {
  const { session } = useSession()
  const userId = session?.user.id

  return useQuery({
    queryKey: ['chat-channels', userId],
    queryFn: async (): Promise<GroupedChannels> => {
      if (!userId) return { dms: [], projectChannels: [], otherChannels: [] }

      const { data: memberships, error: mErr } = await supabase
        .from('chat_channel_members')
        .select('*')
        .eq('user_id', userId)

      if (mErr) throw mErr
      if (!memberships?.length) return { dms: [], projectChannels: [], otherChannels: [] }

      const channelIds = memberships.map((m) => m.channel_id)

      const { data: channels, error: cErr } = await supabase
        .from('chat_channels')
        .select('*, members:chat_channel_members(user_id), project:projects(name)')
        .in('id', channelIds)
        .eq('is_archived', false)
        .order('updated_at', { ascending: false })

      if (cErr) throw cErr

      const memberMap = new Map(memberships.map((m) => [m.channel_id, m]))

      const enrichedPromises = (channels ?? []).map(async (ch) => {
        const membership = memberMap.get(ch.id)!
        let unreadCount = 0

        if (membership.last_read_at) {
          const { count } = await supabase
            .from('chat_messages')
            .select('id', { count: 'exact', head: true })
            .eq('channel_id', ch.id)
            .gt('created_at', membership.last_read_at)
            .neq('user_id', userId)

          unreadCount = count ?? 0
        } else {
          const { count } = await supabase
            .from('chat_messages')
            .select('id', { count: 'exact', head: true })
            .eq('channel_id', ch.id)
            .neq('user_id', userId)

          unreadCount = count ?? 0
        }

        return {
          ...ch,
          membership,
          unreadCount,
          members: ch.members ?? [],
          project: ch.project ?? null,
        } as ChatChannel
      })

      const enriched = await Promise.all(enrichedPromises)

      const dms: ChatChannel[] = []
      const projectChannels: ChatChannel[] = []
      const otherChannels: ChatChannel[] = []

      for (const ch of enriched) {
        if (ch.is_dm) dms.push(ch)
        else if (ch.project_id) projectChannels.push(ch)
        else otherChannels.push(ch)
      }

      return { dms, projectChannels, otherChannels }
    },
    enabled: !!userId,
    refetchInterval: 30_000,
  })
}
