import { useEffect } from 'react'
import { useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { RealtimePostgresChangesPayload } from '@supabase/supabase-js'

interface RealtimeConfig {
  table: string
  filter?: string
  channel: string
}

interface HasId {
  id: string
}

export function useRealtimeQuery<T extends HasId>(
  queryKey: QueryKey,
  queryFn: () => Promise<T[]>,
  config: RealtimeConfig,
) {
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey, queryFn })

  useEffect(() => {
    const channelConfig = {
      event: '*' as const,
      schema: 'public' as const,
      table: config.table,
      ...(config.filter ? { filter: config.filter } : {}),
    }

    const channel = supabase
      .channel(config.channel)
      .on(
        'postgres_changes',
        channelConfig,
        (payload: RealtimePostgresChangesPayload<T>) => {
          queryClient.setQueryData<T[]>(queryKey, (old) => {
            if (!old) return old

            switch (payload.eventType) {
              case 'INSERT':
                return [...old, payload.new as T]

              case 'UPDATE':
                return old.map((item) =>
                  item.id === (payload.new as T).id
                    ? (payload.new as T)
                    : item,
                )

              case 'DELETE':
                return old.filter(
                  (item) => item.id !== (payload.old as HasId).id,
                )

              default:
                return old
            }
          })
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [config.channel, config.table, config.filter, queryClient, queryKey])

  return query
}
