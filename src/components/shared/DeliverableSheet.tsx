import { useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CheckCircle2, XCircle, Clock, MessageSquare, Loader2 } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { useApproveDeliverable } from '@/hooks/partner/useApproveDeliverable'
import { useRejectDeliverable } from '@/hooks/partner/useRejectDeliverable'
import type { Deliverable } from '@/hooks/partner/usePartnerDeliverables'

interface DeliverableSheetProps {
  deliverable: Deliverable | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const statusConfig: Record<string, { label: string; color: string }> = {
  approved: { label: 'Aprovada', color: 'bg-emerald-100 text-emerald-700' },
  rejected: { label: 'Revisão solicitada', color: 'bg-red-100 text-red-700' },
  in_review: { label: 'Em revisão', color: 'bg-amber-100 text-amber-700' },
  in_progress: { label: 'Em andamento', color: 'bg-blue-100 text-blue-700' },
  pending: { label: 'Pendente', color: 'bg-gray-100 text-gray-600' },
  completed: { label: 'Concluída', color: 'bg-emerald-100 text-emerald-700' },
}

const commentTypeIcons: Record<string, React.ReactNode> = {
  approval: <CheckCircle2 className="size-4 text-emerald-600" />,
  rejection: <XCircle className="size-4 text-red-500" />,
}

export function DeliverableSheet({ deliverable, open, onOpenChange }: DeliverableSheetProps) {
  const [showRejectForm, setShowRejectForm] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const approve = useApproveDeliverable()
  const reject = useRejectDeliverable()

  const isReviewable = deliverable?.status === 'in_review'
  const justActed = approve.isSuccess || reject.isSuccess

  function handleApprove() {
    if (!deliverable) return
    approve.mutate(deliverable.id, {
      onSuccess: () => {
        setTimeout(() => onOpenChange(false), 1200)
      },
    })
  }

  function handleReject() {
    if (!deliverable || !rejectReason.trim()) return
    reject.mutate(
      { deliverableId: deliverable.id, reason: rejectReason.trim() },
      {
        onSuccess: () => {
          setRejectReason('')
          setShowRejectForm(false)
          setTimeout(() => onOpenChange(false), 1200)
        },
      },
    )
  }

  function handleOpenChange(value: boolean) {
    if (!value) {
      setShowRejectForm(false)
      setRejectReason('')
      approve.reset()
      reject.reset()
    }
    onOpenChange(value)
  }

  if (!deliverable) return null

  const status = statusConfig[deliverable.status ?? 'pending'] ?? statusConfig.pending
  const sortedComments = [...(deliverable.comments ?? [])].sort(
    (a, b) => new Date(a.created_at ?? '').getTime() - new Date(b.created_at ?? '').getTime(),
  )

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="right"
        className="w-full border-l border-border bg-card sm:max-w-lg"
      >
        <SheetHeader className="border-b border-border pb-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <SheetTitle className="font-heading text-lg font-bold text-foreground">
                {deliverable.name}
              </SheetTitle>
              {deliverable.phase && (
                <span className="mt-1 inline-block text-sm text-muted-foreground">
                  {deliverable.phase}
                </span>
              )}
            </div>
            <Badge className={`shrink-0 ${status.color} border-0 font-medium`}>
              {status.label}
            </Badge>
          </div>
        </SheetHeader>

        <div className="mt-4 flex flex-1 flex-col gap-6 overflow-y-auto">
          {deliverable.description && (
            <div>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Descrição
              </h4>
              <p className="text-sm leading-relaxed text-foreground">
                {deliverable.description}
              </p>
            </div>
          )}

          {deliverable.due_date && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="size-4" />
              <span>
                Prazo: {format(new Date(deliverable.due_date), "dd 'de' MMM, yyyy", { locale: ptBR })}
              </span>
            </div>
          )}

          {/* Comments timeline */}
          <div>
            <h4 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <MessageSquare className="size-3.5" />
              Histórico
            </h4>
            {sortedComments.length === 0 ? (
              <p className="text-sm italic text-muted-foreground">Nenhum comentário ainda.</p>
            ) : (
              <div className="space-y-3">
                {sortedComments.map((comment) => (
                  <div
                    key={comment.id}
                    className="rounded-lg border border-border bg-white p-3"
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      {commentTypeIcons[comment.type ?? ''] ?? (
                        <MessageSquare className="size-4 text-muted-foreground" />
                      )}
                      <span className="text-xs font-medium capitalize text-muted-foreground">
                        {comment.type === 'approval'
                          ? 'Aprovação'
                          : comment.type === 'rejection'
                            ? 'Revisão solicitada'
                            : 'Comentário'}
                      </span>
                      {comment.created_at && (
                        <span className="ml-auto text-xs text-muted-foreground">
                          {format(new Date(comment.created_at), "dd/MM/yy 'às' HH:mm", {
                            locale: ptBR,
                          })}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-foreground">{comment.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action success confirmation */}
          {justActed && (
            <div
              className={`flex items-center gap-3 rounded-xl p-4 ${
                approve.isSuccess
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {approve.isSuccess ? (
                <CheckCircle2 className="size-5" />
              ) : (
                <XCircle className="size-5" />
              )}
              <span className="text-sm font-medium">
                {approve.isSuccess
                  ? 'Entrega aprovada com sucesso!'
                  : 'Revisão solicitada com sucesso!'}
              </span>
            </div>
          )}

          {/* Actions */}
          {isReviewable && !justActed && (
            <div className="mt-auto space-y-3 border-t border-border pt-4">
              {!showRejectForm ? (
                <div className="flex gap-3">
                  <Button
                    onClick={handleApprove}
                    disabled={approve.isPending}
                    className="flex-1 bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
                  >
                    {approve.isPending ? (
                      <Loader2 className="mr-2 size-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="mr-2 size-4" />
                    )}
                    Aprovar
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowRejectForm(true)}
                    className="flex-1 border-border text-foreground hover:bg-muted"
                  >
                    <XCircle className="mr-2 size-4" />
                    Solicitar revisão
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <Textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    placeholder="Descreva o que precisa ser alterado..."
                    className="min-h-[100px] resize-none border-border bg-white text-foreground placeholder:text-muted-foreground focus-visible:ring-emerald-500"
                  />
                  <div className="flex gap-3">
                    <Button
                      onClick={handleReject}
                      disabled={reject.isPending || !rejectReason.trim()}
                      className="flex-1 bg-amber-600 font-semibold text-white hover:bg-amber-700"
                    >
                      {reject.isPending ? (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                      ) : (
                        'Enviar revisão'
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setShowRejectForm(false)
                        setRejectReason('')
                      }}
                      className="text-muted-foreground"
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
