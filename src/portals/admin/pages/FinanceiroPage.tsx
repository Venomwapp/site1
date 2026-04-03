import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Clock,
  Plus,
  Loader2,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  X,
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  useFinancialOverview,
  useMonthlyChart,
  useExpensesByCategory,
} from '@/hooks/financial/useFinancialOverview'
import {
  useTransactions,
  useRecentTransactions,
  useCreateTransaction,
  useFinancialCategories,
  useProjectFinancialSummary,
  type TransactionFilters,
} from '@/hooks/financial/useTransactions'

const BRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

/* ─── Skeleton ─── */
function Skeleton({ className }: { className?: string }) {
  return <div className={`animate-pulse rounded-lg bg-muted ${className ?? ''}`} />
}

/* ─── KPI Card ─── */
function KpiCard({
  label,
  value,
  icon: Icon,
  color,
  loading,
}: {
  label: string
  value: string
  icon: React.ElementType
  color: string
  loading: boolean
}) {
  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <Skeleton className="mb-3 h-3 w-24" />
        <Skeleton className="h-8 w-32" />
      </div>
    )
  }
  return (
    <div className="group rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/20">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 font-heading text-2xl font-bold">{value}</p>
        </div>
        <div
          className="flex size-10 items-center justify-center rounded-xl"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="size-5" style={{ color }} />
        </div>
      </div>
    </div>
  )
}

/* ─── Projects list ─── */
function useSimpleProjects() {
  return useProjectFinancialSummary()
}

/* ─── Page ─── */
export function AdminFinanceiroPage() {
  return (
    <div className="mx-auto max-w-[1400px]">
      <h1 className="font-heading text-2xl font-bold">Financeiro</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Controle financeiro completo de receitas, despesas e faturas.
      </p>

      <Tabs defaultValue="overview" className="mt-6">
        <TabsList>
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="transactions">Transações</TabsTrigger>
          <TabsTrigger value="projects">Por Projeto</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="mt-6">
          <OverviewTab />
        </TabsContent>
        <TabsContent value="transactions" className="mt-6">
          <TransactionsTab />
        </TabsContent>
        <TabsContent value="projects" className="mt-6">
          <ProjectsTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}

/* ═══════════════════════════════════════════
   Tab 1: Visão Geral
   ═══════════════════════════════════════════ */

function OverviewTab() {
  const { data: overview, isLoading: loadingOverview } = useFinancialOverview()
  const { data: monthlyData = [], isLoading: loadingChart } = useMonthlyChart()
  const { data: catData = [], isLoading: loadingCat } = useExpensesByCategory()
  const { data: recentTxs = [], isLoading: loadingRecent } = useRecentTransactions(5)

  return (
    <div className="space-y-6">
      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Receita do mês"
          value={BRL.format(overview?.monthlyRevenue ?? 0)}
          icon={TrendingUp}
          color="#22d4a0"
          loading={loadingOverview}
        />
        <KpiCard
          label="Despesas do mês"
          value={BRL.format(overview?.monthlyExpenses ?? 0)}
          icon={TrendingDown}
          color="#ef4444"
          loading={loadingOverview}
        />
        <KpiCard
          label="Saldo"
          value={BRL.format(overview?.balance ?? 0)}
          icon={Wallet}
          color={(overview?.balance ?? 0) >= 0 ? '#22d4a0' : '#ef4444'}
          loading={loadingOverview}
        />
        <KpiCard
          label="A receber"
          value={BRL.format(overview?.expectedRevenue ?? 0)}
          icon={Clock}
          color="#818cf8"
          loading={loadingOverview}
        />
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Bar chart */}
        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Receitas vs Despesas — Últimos 6 meses
          </h3>
          {loadingChart ? (
            <Skeleton className="h-64 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
                  }
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(val: number) => BRL.format(val)}
                />
                <Bar dataKey="revenue" name="Receita" fill="#22d4a0" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expenses" name="Despesas" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Despesas por categoria
          </h3>
          {loadingCat ? (
            <Skeleton className="mx-auto size-48 rounded-full" />
          ) : catData.length === 0 ? (
            <div className="flex h-48 items-center justify-center">
              <p className="text-sm text-muted-foreground">Sem dados</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={catData}
                  dataKey="amount"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {catData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: number) => BRL.format(val)} />
                <Legend
                  wrapperStyle={{ fontSize: 11 }}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Recent transactions */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Últimas transações
        </h3>
        {loadingRecent ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : recentTxs.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Nenhuma transação registrada.
          </p>
        ) : (
          <div className="divide-y divide-border">
            {recentTxs.map((tx) => (
              <div key={tx.id} className="flex items-center gap-4 py-3">
                <div
                  className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${
                    tx.type === 'income' ? 'bg-emerald-500/10' : 'bg-red-500/10'
                  }`}
                >
                  {tx.type === 'income' ? (
                    <ArrowUpRight className="size-4 text-emerald-400" />
                  ) : (
                    <ArrowDownRight className="size-4 text-red-400" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{tx.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(tx.date), "dd MMM yyyy", { locale: ptBR })}
                    {tx.project && ` · ${tx.project.name}`}
                  </p>
                </div>
                {tx.category && (
                  <Badge
                    className="hidden border-0 text-[10px] sm:flex"
                    style={{
                      backgroundColor: `${tx.category.color ?? '#666'}20`,
                      color: tx.category.color ?? '#666',
                    }}
                  >
                    {tx.category.name}
                  </Badge>
                )}
                <span
                  className={`shrink-0 font-heading text-sm font-bold ${
                    tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}
                  {BRL.format(tx.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

/* ═══════════════════════════════════════════
   Tab 2: Transações
   ═══════════════════════════════════════════ */

function TransactionsTab() {
  const [filters, setFilters] = useState<TransactionFilters>({})
  const [dialogOpen, setDialogOpen] = useState(false)
  const { data: txs = [], isLoading } = useTransactions(filters)
  const { data: categories = [] } = useFinancialCategories()

  const hasFilters = !!(filters.dateFrom || filters.dateTo || filters.type || filters.categoryId)

  function clearFilters() {
    setFilters({})
  }

  return (
    <div className="space-y-4">
      {/* Filters + New button */}
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">De</Label>
          <Input
            type="date"
            value={filters.dateFrom ?? ''}
            onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value || undefined })}
            className="h-9 w-36"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Até</Label>
          <Input
            type="date"
            value={filters.dateTo ?? ''}
            onChange={(e) => setFilters({ ...filters, dateTo: e.target.value || undefined })}
            className="h-9 w-36"
          />
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Tipo</Label>
          <Select
            value={filters.type ?? 'all'}
            onValueChange={(v) =>
              setFilters({ ...filters, type: v === 'all' ? undefined : (v as 'income' | 'expense') })
            }
          >
            <SelectTrigger className="h-9 w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="income">Receita</SelectItem>
              <SelectItem value="expense">Despesa</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs text-muted-foreground">Categoria</Label>
          <Select
            value={filters.categoryId ?? 'all'}
            onValueChange={(v) =>
              setFilters({ ...filters, categoryId: v === 'all' ? undefined : v })
            }
          >
            <SelectTrigger className="h-9 w-40">
              <SelectValue placeholder="Todas" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={clearFilters} className="h-9 gap-1">
            <X className="size-3" /> Limpar
          </Button>
        )}
        <Button onClick={() => setDialogOpen(true)} className="ml-auto h-9 gap-2">
          <Plus className="size-4" /> Nova transação
        </Button>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : txs.length === 0 ? (
        <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border">
          <p className="text-sm text-muted-foreground">Nenhuma transação encontrada.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Data
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Descrição
                </th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">
                  Categoria
                </th>
                <th className="hidden px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground md:table-cell">
                  Projeto
                </th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Valor
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {txs.map((tx) => (
                <tr key={tx.id} className="transition-colors hover:bg-muted/20">
                  <td className="px-4 py-3 text-sm text-muted-foreground">
                    {format(new Date(tx.date), 'dd/MM/yy')}
                  </td>
                  <td className="px-4 py-3">
                    <p className="truncate text-sm font-medium">{tx.description}</p>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    {tx.category ? (
                      <Badge
                        className="border-0 text-[10px]"
                        style={{
                          backgroundColor: `${tx.category.color ?? '#666'}20`,
                          color: tx.category.color ?? '#666',
                        }}
                      >
                        {tx.category.name}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <span className="text-xs text-muted-foreground">
                      {tx.project?.name ?? '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`font-heading text-sm font-bold ${
                        tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {BRL.format(tx.amount)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <NewTransactionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        categories={categories}
      />
    </div>
  )
}

/* ─── New transaction dialog ─── */

function NewTransactionDialog({
  open,
  onOpenChange,
  categories,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  categories: { id: string; name: string; type: string; color: string | null }[]
}) {
  const createTx = useCreateTransaction()
  const [type, setType] = useState<'income' | 'expense'>('income')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [categoryId, setCategoryId] = useState('')
  const [projectId, setProjectId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')

  const filteredCats = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type],
  )

  function handleSubmit() {
    if (!amount || !description) return
    createTx.mutate(
      {
        type,
        amount: parseFloat(amount),
        description,
        date,
        category_id: categoryId || null,
        project_id: projectId || null,
        payment_method: paymentMethod || null,
      },
      {
        onSuccess: () => {
          setAmount('')
          setDescription('')
          setCategoryId('')
          setProjectId('')
          setPaymentMethod('')
          onOpenChange(false)
        },
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova transação</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-2">
          {/* Type toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setType('income')}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                type === 'income'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-border text-muted-foreground hover:border-emerald-500/20'
              }`}
            >
              Receita
            </button>
            <button
              onClick={() => setType('expense')}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-all ${
                type === 'expense'
                  ? 'border-red-500/30 bg-red-500/10 text-red-400'
                  : 'border-border text-muted-foreground hover:border-red-500/20'
              }`}
            >
              Despesa
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Valor *</Label>
              <Input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0,00"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Data</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Descrição *</Label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Pagamento do cliente X"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Categoria</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {filteredCats.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Método</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pix">PIX</SelectItem>
                  <SelectItem value="boleto">Boleto</SelectItem>
                  <SelectItem value="cartao">Cartão</SelectItem>
                  <SelectItem value="transferencia">Transferência</SelectItem>
                  <SelectItem value="dinheiro">Dinheiro</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!amount || !description || createTx.isPending}
            className={type === 'income' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-red-600 hover:bg-red-700'}
          >
            {createTx.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
            Registrar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ═══════════════════════════════════════════
   Tab 3: Por Projeto
   ═══════════════════════════════════════════ */

function ProjectsTab() {
  const { data: projects = [], isLoading } = useProjectFinancialSummary()

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    )
  }

  if (projects.length === 0) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-border">
        <p className="text-sm text-muted-foreground">Nenhum projeto com valor de contrato.</p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-muted/30">
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Projeto
            </th>
            <th className="hidden px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground sm:table-cell">
              Contrato
            </th>
            <th className="hidden px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground md:table-cell">
              Recebido
            </th>
            <th className="hidden px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground md:table-cell">
              Pendente
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              % Recebido
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {projects.map((p) => (
            <tr key={p.id} className="transition-colors hover:bg-muted/20">
              <td className="px-4 py-3">
                <p className="text-sm font-medium">{p.name}</p>
              </td>
              <td className="hidden px-4 py-3 text-right text-sm text-muted-foreground sm:table-cell">
                {BRL.format(p.contractValue)}
              </td>
              <td className="hidden px-4 py-3 text-right text-sm font-medium text-emerald-400 md:table-cell">
                {BRL.format(p.totalReceived)}
              </td>
              <td className="hidden px-4 py-3 text-right text-sm text-muted-foreground md:table-cell">
                {BRL.format(p.pending)}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-3">
                  <div className="hidden h-2 w-24 overflow-hidden rounded-full bg-muted sm:block">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.min(p.percentReceived, 100)}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-sm font-semibold">
                    {p.percentReceived}%
                  </span>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
