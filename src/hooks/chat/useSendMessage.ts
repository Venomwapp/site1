import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import type { ChatMessage } from '@/hooks/chat/useChatMessages'

interface SendInput {
  channelId: string
  content: string
  replyToId?: string
}

export function useSendMessage() {
  const queryClient = useQueryClient()
  const { session } = useSession()

  return useMutation({
    mutationFn: async ({ channelId, content, replyToId }: SendInput) => {
      const userId = session?.user.id
      if (!userId) throw new Error('Não autenticado')

      const { data, error } = await supabase
        .from('chat_messages')
        .insert({
          channel_id: channelId,
          content,
          user_id: userId,
          reply_to_id: replyToId ?? null,
        })
        .select()
        .single()

      if (error) throw error

      await supabase
        .from('chat_channel_members')
        .update({ last_read_at: new Date().toISOString() })
        .eq('channel_id', channelId)
        .eq('user_id', userId)

      return data
    },
    onMutate: async ({ channelId, content, replyToId }) => {
      const queryKey = ['chat-messages', channelId]
      await queryClient.cancelQueries({ queryKey })
      const previous = queryClient.getQueryData<ChatMessage[]>(queryKey)

      const optimistic: ChatMessage = {
        id: `temp-${Date.now()}`,
        channel_id: channelId,
        content,
        user_id: session?.user.id ?? '',
        created_at: new Date().toISOString(),
        edited_at: null,
        is_pinned: false,
        reactions: null,
        attachments: null,
        reply_to_id: replyToId ?? null,
        reply_to: null,
      }

      queryClient.setQueryData<ChatMessage[]>(queryKey, (old) =>
        old ? [...old, optimistic] : [optimistic],
      )

      return { previous, queryKey }
    },
    onError: (_err, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(context.queryKey, context.previous)
      }
      toast.error('Erro ao enviar mensagem')
    },
    onSettled: (_data, _err, { channelId }) => {
      queryClient.invalidateQueries({ queryKey: ['chat-channels'] })
    },
  })
}

export function useToggleReaction() {
  const queryClient = useQueryClient()
  const { session } = useSession()

  return useMutation({
    mutationFn: async ({
      messageId,
      channelId,
      emoji,
    }: {
      messageId: string
      channelId: string
      emoji: string
    }) => {
      const userId = session?.user.id
      if (!userId) throw new Error('Não autenticado')

      const { data: msg } = await supabase
        .from('chat_messages')
        .select('reactions')
        .eq('id', messageId)
        .single()

      const reactions = (msg?.reactions as Record<string, string[]> | null) ?? {}
      const users = reactions[emoji] ?? []

      if (users.includes(userId)) {
        reactions[emoji] = users.filter((u) => u !== userId)
        if (reactions[emoji].length === 0) delete reactions[emoji]
      } else {
        reactions[emoji] = [...users, userId]
      }

      const { error } = await supabase
        .from('chat_messages')
        .update({ reactions })
        .eq('id', messageId)

      if (error) throw error
    },
    onSettled: (_d, _e, { channelId }) => {
      queryClient.invalidateQueries({ queryKey: ['chat-messages', channelId] })
    },
  })
}
