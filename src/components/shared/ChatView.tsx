import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { useSearchParams } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  Hash,
  MessageSquare,
  Plus,
  Send,
  Reply,
  Pin,
  SmilePlus,
  ChevronUp,
  Loader2,
  Users,
  X,
  Search,
  File,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import {
  useChatChannels,
  type ChatChannel,
} from '@/hooks/chat/useChatChannels'
import { useChatMessages, type ChatMessage } from '@/hooks/chat/useChatMessages'
import { useSendMessage, useToggleReaction } from '@/hooks/chat/useSendMessage'
import { useCreateDM } from '@/hooks/chat/useCreateDM'
import { useChatPresence } from '@/hooks/chat/useChatPresence'

const QUICK_REACTIONS = ['👍', '❤️', '😂', '🎉', '🚀', '👀']

interface ChatViewProps {
  basePath: string
}

export function ChatView({ basePath }: ChatViewProps) {
  const [searchParams, setSearchParams] = useSearchParams()
  const activeChannelId = searchParams.get('channel')
  const { data: grouped, isLoading: loadingChannels } = useChatChannels()
  const [showDetails, setShowDetails] = useState(true)
  const [newDmOpen, setNewDmOpen] = useState(false)

  function selectChannel(id: string) {
    setSearchParams({ channel: id })
  }

  const allChannels = useMemo(() => {
    if (!grouped) return []
    return [...grouped.dms, ...grouped.projectChannels, ...grouped.otherChannels]
  }, [grouped])

  const activeChannel = allChannels.find((c) => c.id === activeChannelId) ?? null

  return (
    <div className="flex h-[calc(100vh-8rem)] overflow-hidden rounded-xl border border-border bg-card">
      {/* Left: Channel list */}
      <div className="flex w-64 shrink-0 flex-col border-r border-border">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 className="font-heading text-sm font-bold">Chat</h2>
          <button
            onClick={() => setNewDmOpen(true)}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Plus className="size-4" />
          </button>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-2">
            {loadingChannels ? (
              <div className="space-y-2 p-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-10 animate-pulse rounded-lg bg-muted" />
                ))}
              </div>
            ) : (
              <>
                {grouped && grouped.dms.length > 0 && (
                  <ChannelSection
                    title="Mensagens Diretas"
                    channels={grouped.dms}
                    activeId={activeChannelId}
                    onSelect={selectChannel}
                    isDm
                  />
                )}
                {grouped && grouped.projectChannels.length > 0 && (
                  <ChannelSection
                    title="Canais de Projeto"
                    channels={grouped.projectChannels}
                    activeId={activeChannelId}
                    onSelect={selectChannel}
                  />
                )}
                {grouped && grouped.otherChannels.length > 0 && (
                  <ChannelSection
                    title="Canais"
                    channels={grouped.otherChannels}
                    activeId={activeChannelId}
                    onSelect={selectChannel}
                  />
                )}
                {grouped &&
                  grouped.dms.length === 0 &&
                  grouped.projectChannels.length === 0 &&
                  grouped.otherChannels.length === 0 && (
                    <p className="p-4 text-center text-xs text-muted-foreground">
                      Nenhum canal ainda.
                    </p>
                  )}
              </>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Center: Messages */}
      <div className="flex min-w-0 flex-1 flex-col">
        {activeChannel ? (
          <MessagePane
            channel={activeChannel}
            onToggleDetails={() => setShowDetails((v) => !v)}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <MessageSquare className="mb-3 size-12 text-muted-foreground/20" />
            <p className="text-sm text-muted-foreground">
              Selecione um canal para começar.
            </p>
          </div>
        )}
      </div>

      {/* Right: Details */}
      {activeChannel && showDetails && (
        <DetailsPanel channel={activeChannel} />
      )}

      {/* New DM dialog */}
      <NewDmDialog
        open={newDmOpen}
        onOpenChange={setNewDmOpen}
        basePath={basePath}
      />
    </div>
  )
}

/* ─── Channel section ─── */

function ChannelSection({
  title,
  channels,
  activeId,
  onSelect,
  isDm,
}: {
  title: string
  channels: ChatChannel[]
  activeId: string | null
  onSelect: (id: string) => void
  isDm?: boolean
}) {
  return (
    <div className="mb-3">
      <p className="mb-1 px-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      {channels.map((ch) => {
        const isActive = ch.id === activeId
        const initials = (ch.name ?? 'CH').slice(0, 2).toUpperCase()

        return (
          <button
            key={ch.id}
            onClick={() => onSelect(ch.id)}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left text-sm transition-colors ${
              isActive
                ? 'bg-primary/10 text-primary'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            {isDm ? (
              <Avatar className="size-7">
                <AvatarFallback className="bg-primary/15 text-[10px] font-semibold text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
            ) : (
              <Hash className="size-4 shrink-0" />
            )}
            <span className="min-w-0 flex-1 truncate">
              {ch.name ?? 'Canal'}
            </span>
            {ch.unreadCount > 0 && (
              <Badge className="size-5 justify-center rounded-full border-0 bg-primary p-0 text-[10px] text-primary-foreground">
                {ch.unreadCount > 99 ? '99' : ch.unreadCount}
              </Badge>
            )}
          </button>
        )
      })}
    </div>
  )
}

/* ─── Message pane ─── */

function MessagePane({
  channel,
  onToggleDetails,
}: {
  channel: ChatChannel
  onToggleDetails: () => void
}) {
  const { session } = useSession()
  const userId = session?.user.id ?? ''
  const { data: messages = [], isLoading, loadMore, loadedAll } = useChatMessages(channel.id)
  const sendMessage = useSendMessage()
  const toggleReaction = useToggleReaction()
  const { typingUsers, setTyping } = useChatPresence(channel.id)

  const [input, setInput] = useState('')
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null)
  const [reactionMsgId, setReactionMsgId] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout>>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages.length])

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  function handleInputChange(value: string) {
    setInput(value)
    setTyping(true)
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = setTimeout(() => setTyping(false), 2000)
  }

  function handleSend() {
    const content = input.trim()
    if (!content) return
    sendMessage.mutate({
      channelId: channel.id,
      content,
      replyToId: replyTo?.id,
    })
    setInput('')
    setReplyTo(null)
    setTyping(false)
  }

  function handleReaction(messageId: string, emoji: string) {
    toggleReaction.mutate({ messageId, channelId: channel.id, emoji })
    setReactionMsgId(null)
  }

  return (
    <>
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Hash className="size-4 text-muted-foreground" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{channel.name ?? 'Canal'}</p>
          <p className="text-[10px] text-muted-foreground">
            {channel.members.length} membro{channel.members.length !== 1 ? 's' : ''}
          </p>
        </div>
        <button
          onClick={onToggleDetails}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Users className="size-4" />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4">
        {!loadedAll && messages.length > 0 && (
          <div className="mb-4 flex justify-center">
            <Button
              variant="ghost"
              size="sm"
              onClick={loadMore}
              className="gap-1 text-xs"
            >
              <ChevronUp className="size-3" /> Carregar anteriores
            </Button>
          </div>
        )}

        {isLoading ? (
          <div className="flex h-full items-center justify-center">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <MessageSquare className="mb-2 size-8 text-muted-foreground/20" />
            <p className="text-xs text-muted-foreground">
              Nenhuma mensagem ainda. Comece a conversa!
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {messages.map((msg) => {
              const isOwn = msg.user_id === userId
              const isOptimistic = msg.id.startsWith('temp-')
              const reactions = (msg.reactions as Record<string, string[]> | null) ?? {}

              return (
                <div
                  key={msg.id}
                  className={`group flex gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted/30 ${
                    isOwn ? 'flex-row-reverse' : ''
                  } ${isOptimistic ? 'opacity-60' : ''}`}
                >
                  {!isOwn && (
                    <Avatar className="mt-0.5 size-7 shrink-0">
                      <AvatarFallback className="bg-primary/15 text-[10px] font-semibold text-primary">
                        {msg.user_id.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}

                  <div className={`max-w-[70%] ${isOwn ? 'text-right' : ''}`}>
                    <div className="mb-0.5 flex items-center gap-2">
                      {!isOwn && (
                        <span className="text-xs font-semibold">
                          {msg.user_id.slice(0, 8)}
                        </span>
                      )}
                      {msg.created_at && (
                        <span className="text-[10px] text-muted-foreground">
                          {formatDistanceToNow(new Date(msg.created_at), {
                            addSuffix: true,
                            locale: ptBR,
                          })}
                        </span>
                      )}
                      {msg.is_pinned && <Pin className="size-3 text-amber-400" />}
                    </div>

                    {/* Reply quote */}
                    {msg.reply_to && (
                      <div className="mb-1 rounded border-l-2 border-primary/30 bg-muted/50 px-2 py-1 text-left">
                        <p className="truncate text-[10px] text-muted-foreground">
                          {msg.reply_to.content}
                        </p>
                      </div>
                    )}

                    <div
                      className={`inline-block rounded-xl px-3 py-2 text-sm ${
                        isOwn
                          ? 'bg-primary/15 text-foreground'
                          : 'bg-muted text-foreground'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words text-left">
                        {msg.content}
                      </p>
                    </div>

                    {/* Reactions */}
                    {Object.keys(reactions).length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-1">
                        {Object.entries(reactions).map(([emoji, users]) => (
                          <button
                            key={emoji}
                            onClick={() => handleReaction(msg.id, emoji)}
                            className={`flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-xs transition-colors ${
                              (users as string[]).includes(userId)
                                ? 'border-primary/30 bg-primary/10'
                                : 'border-border hover:bg-muted'
                            }`}
                          >
                            <span>{emoji}</span>
                            <span className="text-[10px] text-muted-foreground">
                              {(users as string[]).length}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Hover actions */}
                    {!isOptimistic && (
                      <div className="mt-0.5 flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                          onClick={() => setReplyTo(msg)}
                          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          title="Responder"
                        >
                          <Reply className="size-3" />
                        </button>
                        <button
                          onClick={() =>
                            setReactionMsgId(reactionMsgId === msg.id ? null : msg.id)
                          }
                          className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                          title="Reagir"
                        >
                          <SmilePlus className="size-3" />
                        </button>
                      </div>
                    )}

                    {/* Reaction picker */}
                    {reactionMsgId === msg.id && (
                      <div className="mt-1 flex gap-1 rounded-lg border border-border bg-popover p-1 shadow-lg">
                        {QUICK_REACTIONS.map((emoji) => (
                          <button
                            key={emoji}
                            onClick={() => handleReaction(msg.id, emoji)}
                            className="rounded px-1.5 py-0.5 text-sm hover:bg-muted"
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Typing indicator */}
      {typingUsers.length > 0 && (
        <div className="px-4 py-1">
          <p className="text-[10px] italic text-muted-foreground">
            {typingUsers.length === 1
              ? `${typingUsers[0].slice(0, 8)} está digitando...`
              : `${typingUsers.length} pessoas digitando...`}
          </p>
        </div>
      )}

      {/* Reply bar */}
      {replyTo && (
        <div className="flex items-center gap-2 border-t border-border bg-muted/30 px-4 py-2">
          <Reply className="size-3 text-muted-foreground" />
          <p className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
            Respondendo a: {replyTo.content}
          </p>
          <button
            onClick={() => setReplyTo(null)}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-3" />
          </button>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-border p-3">
        <div className="flex items-end gap-2 rounded-xl border border-border bg-background px-3 py-2">
          <textarea
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escreva uma mensagem..."
            rows={1}
            className="max-h-24 min-h-[36px] flex-1 resize-none bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <Button
            size="sm"
            onClick={handleSend}
            disabled={!input.trim() || sendMessage.isPending}
            className="size-8 shrink-0 p-0"
          >
            <Send className="size-4" />
          </Button>
        </div>
      </div>
    </>
  )
}

/* ─── Details panel ─── */

function DetailsPanel({ channel }: { channel: ChatChannel }) {
  const { data: messages = [] } = useChatMessages(channel.id)
  const { onlineUsers } = useChatPresence(channel.id)

  const onlineSet = useMemo(() => new Set(onlineUsers), [onlineUsers])
  const pinnedMessages = useMemo(
    () => messages.filter((m) => m.is_pinned),
    [messages],
  )
  const filesMessages = useMemo(
    () => messages.filter((m) => m.attachments != null),
    [messages],
  )

  const onlineMembers = channel.members.filter((m) => onlineSet.has(m.user_id))
  const offlineMembers = channel.members.filter((m) => !onlineSet.has(m.user_id))

  return (
    <div className="flex w-64 shrink-0 flex-col border-l border-border">
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Detalhes
        </h3>
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-5 p-4">
          {/* Online */}
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Online ({onlineMembers.length})
            </p>
            <div className="space-y-1.5">
              {onlineMembers.map((m) => (
                <div key={m.user_id} className="flex items-center gap-2">
                  <div className="relative">
                    <Avatar className="size-6">
                      <AvatarFallback className="bg-primary/15 text-[9px] font-semibold text-primary">
                        {m.user_id.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card bg-emerald-400" />
                  </div>
                  <span className="truncate text-xs">{m.user_id.slice(0, 8)}</span>
                </div>
              ))}
              {onlineMembers.length === 0 && (
                <p className="text-[10px] italic text-muted-foreground">Ninguém online</p>
              )}
            </div>
          </div>

          {/* Offline */}
          {offlineMembers.length > 0 && (
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Offline ({offlineMembers.length})
              </p>
              <div className="space-y-1.5">
                {offlineMembers.map((m) => (
                  <div key={m.user_id} className="flex items-center gap-2 opacity-50">
                    <Avatar className="size-6">
                      <AvatarFallback className="bg-muted text-[9px] font-semibold text-muted-foreground">
                        {m.user_id.slice(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="truncate text-xs">{m.user_id.slice(0, 8)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Pinned */}
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Fixadas ({pinnedMessages.length})
            </p>
            {pinnedMessages.length === 0 ? (
              <p className="text-[10px] italic text-muted-foreground">
                Nenhuma mensagem fixada
              </p>
            ) : (
              <div className="space-y-1.5">
                {pinnedMessages.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg border border-border bg-muted/30 p-2"
                  >
                    <p className="line-clamp-2 text-xs">{m.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Files */}
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Arquivos ({filesMessages.length})
            </p>
            {filesMessages.length === 0 ? (
              <p className="text-[10px] italic text-muted-foreground">
                Nenhum arquivo compartilhado
              </p>
            ) : (
              <div className="space-y-1.5">
                {filesMessages.slice(0, 10).map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center gap-2 rounded-lg border border-border p-2"
                  >
                    <File className="size-3.5 text-muted-foreground" />
                    <span className="min-w-0 flex-1 truncate text-xs">
                      Anexo
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}

/* ─── New DM dialog ─── */

function NewDmDialog({
  open,
  onOpenChange,
  basePath,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  basePath: string
}) {
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<{ id: string; email: string }[]>([])
  const [searching, setSearching] = useState(false)
  const createDm = useCreateDM(basePath)

  async function handleSearch(term: string) {
    setSearch(term)
    if (term.length < 2) {
      setResults([])
      return
    }

    setSearching(true)
    try {
      const { data } = await supabase.rpc('search_users', {
        search_term: term,
      })
      setResults((data ?? []) as { id: string; email: string }[])
    } catch {
      setResults([])
    } finally {
      setSearching(false)
    }
  }

  function handleSelect(userId: string) {
    createDm.mutate(userId)
    onOpenChange(false)
    setSearch('')
    setResults([])
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Nova conversa</DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Buscar por nome ou email..."
              className="pl-9"
            />
          </div>
          <div className="max-h-48 space-y-1 overflow-y-auto">
            {searching && (
              <div className="flex justify-center py-4">
                <Loader2 className="size-4 animate-spin text-primary" />
              </div>
            )}
            {!searching && results.length === 0 && search.length >= 2 && (
              <p className="py-4 text-center text-xs text-muted-foreground">
                Nenhum usuário encontrado.
              </p>
            )}
            {results.map((user) => (
              <button
                key={user.id}
                onClick={() => handleSelect(user.id)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-muted"
              >
                <Avatar className="size-7">
                  <AvatarFallback className="bg-primary/15 text-[10px] font-semibold text-primary">
                    {user.email.slice(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="truncate text-sm">{user.email}</span>
              </button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
