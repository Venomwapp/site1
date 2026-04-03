import { useState } from 'react'
import { Sun, Moon, Globe, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function AdminSettingsPage() {
  const [name, setName] = useState('Lucas Andrade')
  const [email, setEmail] = useState('lucas@venomw.com')
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  const [language, setLanguage] = useState('pt-BR')

  const initials = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold">Configurações</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gerencie seu perfil e preferências.
        </p>
      </div>

      {/* Profile section */}
      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Perfil
        </h2>

        <div className="mt-5 flex items-center gap-5">
          <div className="flex size-16 items-center justify-center rounded-full bg-primary/10">
            <span className="font-heading text-lg font-bold text-primary">
              {initials}
            </span>
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">{name}</p>
            <p className="text-xs text-muted-foreground">{email}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="settings-name">Nome completo</Label>
            <Input
              id="settings-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="settings-email">Email</Label>
            <Input
              id="settings-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <Button>Salvar alterações</Button>
        </div>
      </section>

      {/* Preferences */}
      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Preferências
        </h2>

        <div className="mt-5 space-y-5">
          {/* Theme toggle */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {theme === 'light' ? (
                <Sun className="size-4 text-amber-400" />
              ) : (
                <Moon className="size-4 text-indigo-400" />
              )}
              <div>
                <p className="text-sm font-medium">Tema</p>
                <p className="text-xs text-muted-foreground">
                  {theme === 'light' ? 'Claro' : 'Escuro'}
                </p>
              </div>
            </div>
            <div className="flex gap-1 rounded-lg border border-border bg-muted p-1">
              <button
                onClick={() => setTheme('light')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-all ${
                  theme === 'light'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Claro
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-all ${
                  theme === 'dark'
                    ? 'bg-card text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Escuro
              </button>
            </div>
          </div>

          {/* Language selector */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="size-4 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Idioma</p>
                <p className="text-xs text-muted-foreground">Idioma da interface</p>
              </div>
            </div>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="h-8 rounded-lg border border-border bg-muted px-3 text-xs font-medium text-foreground outline-none focus:border-ring"
            >
              <option value="pt-BR">Português (BR)</option>
              <option value="en">English</option>
              <option value="es">Español</option>
            </select>
          </div>
        </div>
      </section>

      {/* Danger zone */}
      <section className="rounded-xl border border-red-500/20 bg-red-500/[0.03] p-6">
        <h2 className="font-heading text-sm font-semibold uppercase tracking-wider text-red-400">
          Zona de perigo
        </h2>
        <p className="mt-2 text-xs text-muted-foreground">
          Ações irreversíveis. Proceda com cuidado.
        </p>
        <div className="mt-4">
          <Button variant="destructive">
            <Trash2 className="size-4" />
            Excluir minha conta
          </Button>
        </div>
      </section>
    </div>
  )
}
