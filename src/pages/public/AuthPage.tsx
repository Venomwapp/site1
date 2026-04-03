import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { useSession } from '@/hooks/auth/useSession'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Loader2,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  Shield,
  Users,
  Handshake,
  Zap,
} from 'lucide-react'

const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})

const signupSchema = loginSchema.extend({
  name: z.string().min(2, 'Mínimo 2 caracteres'),
  confirmPassword: z.string().min(6, 'Mínimo 6 caracteres'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword'],
})

const magicLinkSchema = z.object({
  email: z.string().email('Email inválido'),
})

type LoginValues = z.infer<typeof loginSchema>
type SignupValues = z.infer<typeof signupSchema>
type MagicLinkValues = z.infer<typeof magicLinkSchema>

type AuthMode = 'login' | 'signup' | 'magic-link' | 'forgot-password'

const TEST_ACCOUNTS = [
  {
    label: 'Admin',
    description: 'Acesso total ao sistema',
    email: 'admin@venomwtest.com',
    password: 'admin123',
    portal: 'admin',
    icon: Shield,
  },
  {
    label: 'Equipe',
    description: 'Portal da equipe interna',
    email: 'equipe@venomwtest.com',
    password: 'equipe123',
    portal: 'member',
    icon: Users,
  },
  {
    label: 'Parceiro',
    description: 'Portal do cliente externo',
    email: 'parceiro@venomwtest.com',
    password: 'parceiro123',
    portal: 'partner',
    icon: Handshake,
  },
] as const

interface QuickFill {
  email: string
  password: string
}

export function AuthPage() {
  const [mode, setMode] = useState<AuthMode>('login')
  const [quickFill, setQuickFill] = useState<QuickFill | null>(null)
  const { session } = useSession()
  const navigate = useNavigate()

  useEffect(() => {
    if (session) {
      navigate('/auth-redirect', { replace: true })
    }
  }, [session, navigate])

  function handleQuickAccess(account: typeof TEST_ACCOUNTS[number]) {
    setMode('login')
    setQuickFill({ email: account.email, password: account.password })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="flex w-full max-w-4xl flex-col items-start gap-6 lg:flex-row">
        {/* Coluna principal - Login */}
        <div className="w-full lg:flex-1">
          <div className="mb-8 text-center lg:text-left">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              <span className="text-xs font-medium text-primary">Plataforma de Gestão</span>
            </div>
            <h1 className="font-heading text-3xl font-bold tracking-tight text-foreground">
              VenomW <span className="text-primary">2.0</span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {mode === 'login' && 'Entre na sua conta para continuar'}
              {mode === 'signup' && 'Crie sua conta para começar'}
              {mode === 'magic-link' && 'Receba um link de acesso no email'}
              {mode === 'forgot-password' && 'Recupere o acesso à sua conta'}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            {mode === 'login' && (
              <LoginForm
                onSwitch={setMode}
                quickFill={quickFill}
                onQuickFillConsumed={() => setQuickFill(null)}
              />
            )}
            {mode === 'signup' && <SignupForm onSwitch={setMode} />}
            {mode === 'magic-link' && <MagicLinkForm onSwitch={setMode} />}
            {mode === 'forgot-password' && <ForgotPasswordForm onSwitch={setMode} />}
          </div>

          <p className="mt-6 text-center text-xs text-muted-foreground lg:text-left">
            Ao continuar, você concorda com os Termos de Uso e Política de Privacidade.
          </p>
        </div>

        {/* Coluna lateral - Acesso Rápido */}
        <div className="w-full lg:w-72 lg:pt-[88px]">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <Zap className="h-4 w-4 text-primary" />
              <h2 className="font-heading text-sm font-bold text-foreground">Acesso Rápido</h2>
            </div>
            <p className="mb-4 text-xs text-muted-foreground">
              Clique para preencher e entrar com uma conta de teste.
            </p>
            <div className="space-y-2.5">
              {TEST_ACCOUNTS.map((account) => (
                <QuickAccessButton
                  key={account.email}
                  account={account}
                  onClick={() => handleQuickAccess(account)}
                />
              ))}
            </div>
            <div className="mt-4 rounded-lg border border-border bg-muted/40 px-3 py-2">
              <p className="text-[11px] leading-relaxed text-muted-foreground">
                Emails <code className="rounded bg-muted px-1 py-0.5 text-[10px] text-foreground">@venomwtest.com</code>
                {' '}— contas criadas no primeiro acesso. Senhas:{' '}
                <code className="rounded bg-muted px-1 py-0.5 text-[10px] text-foreground">admin123</code>
                {', '}
                <code className="rounded bg-muted px-1 py-0.5 text-[10px] text-foreground">equipe123</code>
                {', '}
                <code className="rounded bg-muted px-1 py-0.5 text-[10px] text-foreground">parceiro123</code>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function QuickAccessButton({
  account,
  onClick,
}: {
  account: typeof TEST_ACCOUNTS[number]
  onClick: () => void
}) {
  const Icon = account.icon

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 rounded-xl border border-border bg-muted/30 px-3.5 py-3 text-left transition-colors hover:bg-muted"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted text-foreground">
        <Icon className="h-4.5 w-4.5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">{account.label}</p>
        <p className="truncate text-[11px] text-muted-foreground">{account.description}</p>
      </div>
      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  )
}

interface LoginFormProps {
  onSwitch: (mode: AuthMode) => void
  quickFill: QuickFill | null
  onQuickFillConsumed: () => void
}

function LoginForm({ onSwitch, quickFill, onQuickFillConsumed }: LoginFormProps) {
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  })

  useEffect(() => {
    if (!quickFill) return
    setValue('email', quickFill.email)
    setValue('password', quickFill.password)
    onQuickFillConsumed()

    async function autoLogin() {
      setLoading(true)

      let { error } = await supabase.auth.signInWithPassword({
        email: quickFill!.email,
        password: quickFill!.password,
      })

      if (error?.message?.includes('Invalid login credentials')) {
        toast.info('Criando conta de teste...')
        const { error: signupError } = await supabase.auth.signUp({
          email: quickFill!.email,
          password: quickFill!.password,
          options: {
            data: { full_name: quickFill!.email.split('@')[0] },
          },
        })

        if (signupError) {
          toast.error(`Erro ao criar conta: ${signupError.message}`)
          setLoading(false)
          return
        }

        const result = await supabase.auth.signInWithPassword({
          email: quickFill!.email,
          password: quickFill!.password,
        })
        error = result.error
      }

      setLoading(false)

      if (error) {
        if (error.message.includes('Email not confirmed')) {
          toast.error('Email não confirmado. Desative a confirmação de email no Supabase Dashboard para contas de teste.')
        } else {
          toast.error(error.message)
        }
        return
      }

      toast.success('Login realizado com sucesso!')
    }

    const timer = setTimeout(autoLogin, 150)
    return () => clearTimeout(timer)
  }, [quickFill, setValue, onQuickFillConsumed])

  async function onSubmit(values: LoginValues) {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    })
    setLoading(false)

    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        toast.error('Email ou senha incorretos')
      } else if (error.message.includes('Email not confirmed')) {
        toast.error('Confirme seu email antes de entrar')
      } else {
        toast.error(error.message)
      }
      return
    }

    toast.success('Login realizado com sucesso!')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="email"
            type="email"
            placeholder="seu@email.com"
            className="h-10 pl-9"
            {...register('email')}
          />
        </div>
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Senha</Label>
          <button
            type="button"
            onClick={() => onSwitch('forgot-password')}
            className="text-xs text-primary hover:underline"
          >
            Esqueceu a senha?
          </button>
        </div>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            className="h-10 pl-9"
            {...register('password')}
          />
        </div>
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>

      <Button type="submit" className="h-10 w-full gap-2" disabled={loading}>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            Entrar
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-card px-3 text-xs text-muted-foreground">ou</span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-10 w-full gap-2"
        onClick={() => onSwitch('magic-link')}
      >
        <Mail className="h-4 w-4" />
        Entrar com Magic Link
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Não tem conta?{' '}
        <button
          type="button"
          onClick={() => onSwitch('signup')}
          className="font-medium text-primary hover:underline"
        >
          Criar conta
        </button>
      </p>
    </form>
  )
}

function SignupForm({ onSwitch }: { onSwitch: (mode: AuthMode) => void }) {
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<SignupValues>({
    resolver: zodResolver(signupSchema),
  })

  async function onSubmit(values: SignupValues) {
    setLoading(true)
    const { error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { full_name: values.name },
        emailRedirectTo: `${window.location.origin}/auth-redirect`,
      },
    })
    setLoading(false)

    if (error) {
      if (error.message.includes('already registered')) {
        toast.error('Este email já está cadastrado')
      } else {
        toast.error(error.message)
      }
      return
    }

    toast.success('Conta criada! Verifique seu email para confirmar.')
    onSwitch('login')
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="name">Nome completo</Label>
        <Input
          id="name"
          type="text"
          placeholder="Seu nome"
          className="h-10"
          {...register('name')}
        />
        {errors.name && (
          <p className="text-xs text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="signup-email">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="signup-email"
            type="email"
            placeholder="seu@email.com"
            className="h-10 pl-9"
            {...register('email')}
          />
        </div>
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="signup-password">Senha</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="signup-password"
            type="password"
            placeholder="••••••••"
            className="h-10 pl-9"
            {...register('password')}
          />
        </div>
        {errors.password && (
          <p className="text-xs text-destructive">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirm-password">Confirmar senha</Label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="confirm-password"
            type="password"
            placeholder="••••••••"
            className="h-10 pl-9"
            {...register('confirmPassword')}
          />
        </div>
        {errors.confirmPassword && (
          <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>
        )}
      </div>

      <Button type="submit" className="h-10 w-full gap-2" disabled={loading}>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            Criar conta
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Já tem conta?{' '}
        <button
          type="button"
          onClick={() => onSwitch('login')}
          className="font-medium text-primary hover:underline"
        >
          Entrar
        </button>
      </p>
    </form>
  )
}

function MagicLinkForm({ onSwitch }: { onSwitch: (mode: AuthMode) => void }) {
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<MagicLinkValues>({
    resolver: zodResolver(magicLinkSchema),
  })

  async function onSubmit(values: MagicLinkValues) {
    setLoading(true)
    const { error } = await supabase.auth.signInWithOtp({
      email: values.email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth-redirect`,
      },
    })
    setLoading(false)

    if (error) {
      toast.error(error.message)
      return
    }

    setSent(true)
    toast.success('Link enviado! Verifique seu email.')
  }

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <Mail className="h-7 w-7 text-primary" />
        </div>
        <div>
          <h3 className="font-heading text-lg font-bold">Verifique seu email</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Enviamos um link de acesso. Clique no link para entrar automaticamente.
          </p>
        </div>
        <Button
          variant="outline"
          className="h-10 w-full"
          onClick={() => { setSent(false); onSwitch('login') }}
        >
          Voltar ao login
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="magic-email">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="magic-email"
            type="email"
            placeholder="seu@email.com"
            className="h-10 pl-9"
            {...register('email')}
          />
        </div>
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <Button type="submit" className="h-10 w-full gap-2" disabled={loading}>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            Enviar Magic Link
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        <button
          type="button"
          onClick={() => onSwitch('login')}
          className="font-medium text-primary hover:underline"
        >
          Voltar ao login com senha
        </button>
      </p>
    </form>
  )
}

function ForgotPasswordForm({ onSwitch }: { onSwitch: (mode: AuthMode) => void }) {
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<MagicLinkValues>({
    resolver: zodResolver(magicLinkSchema),
  })

  async function onSubmit(values: MagicLinkValues) {
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(values.email, {
      redirectTo: `${window.location.origin}/auth-redirect`,
    })
    setLoading(false)

    if (error) {
      toast.error(error.message)
      return
    }

    setSent(true)
    toast.success('Email de recuperação enviado!')
  }

  if (sent) {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
          <Mail className="h-7 w-7 text-primary" />
        </div>
        <div>
          <h3 className="font-heading text-lg font-bold">Email enviado</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Se este email estiver cadastrado, você receberá as instruções para redefinir sua senha.
          </p>
        </div>
        <Button
          variant="outline"
          className="h-10 w-full"
          onClick={() => { setSent(false); onSwitch('login') }}
        >
          Voltar ao login
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="forgot-email">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="forgot-email"
            type="email"
            placeholder="seu@email.com"
            className="h-10 pl-9"
            {...register('email')}
          />
        </div>
        {errors.email && (
          <p className="text-xs text-destructive">{errors.email.message}</p>
        )}
      </div>

      <Button type="submit" className="h-10 w-full gap-2" disabled={loading}>
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            Enviar email de recuperação
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        <button
          type="button"
          onClick={() => onSwitch('login')}
          className="font-medium text-primary hover:underline"
        >
          Voltar ao login
        </button>
      </p>
    </form>
  )
}
