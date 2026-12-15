import { useState } from 'react'
import { Button, Field, Input } from '@/components/ui'
import { errorMessage, supabase } from '@/lib/supabase'
import { cn } from '@/lib/cn'
import { useAuth } from './AuthProvider'
import { Clock, LogOut } from 'lucide-react'

function BrandPanel() {
  return (
    <div className="relative hidden overflow-hidden bg-offwhite text-carvao lg:flex lg:flex-col lg:justify-between lg:p-12">
      <img src="/zigra-horizontal-cor-fundo-claro.svg" alt="ZIGRA Creative Marketing Studio" className="-ml-9 -mt-6 h-28 w-auto self-start" />
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="z-bar absolute -right-16 top-[30%] h-4 w-[70%] bg-lime" />
        <div className="z-bar absolute -right-24 top-[36%] h-1.5 w-[55%] bg-roxo" />
        <div className="z-bar absolute -right-10 top-[41%] h-1 w-[40%] bg-coral" />
      </div>
      <div className="relative">
        <p className="kicker mb-4 !text-carvao/60">Agency Management Platform</p>
        <h1 className="max-w-md font-display text-[64px] font-semibold leading-[0.92] tracking-[-0.05em]">Marcas em movimento.</h1>
        <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-carvao/70">
          Estratégia, gestão, criatividade, tecnologia e performance da agência em um só lugar.
        </p>
      </div>
      <p className="relative font-display text-[12px] uppercase tracking-[0.14em] text-carvao/50">Strategy. Creativity. Technology.</p>
    </div>
  )
}

export function LoginPage() {
  const [mode, setMode] = useState<'entrar' | 'criar' | 'recuperar'>('entrar')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true); setMsg(null)
    try {
      if (mode === 'entrar') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else if (mode === 'criar') {
        if (name.trim().length < 2) throw new Error('Informe seu nome.')
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name.trim() }, emailRedirectTo: window.location.origin } })
        if (error) throw error
        if (!data.session) setMsg({ tone: 'ok', text: 'Conta criada. Confirme pelo link enviado ao seu e-mail.' })
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/redefinir-senha` })
        if (error) throw error
        setMsg({ tone: 'ok', text: 'Se o e-mail tiver conta, você receberá um link para redefinir a senha.' })
      }
    } catch (err) {
      setMsg({ tone: 'err', text: errorMessage(err) })
    } finally { setBusy(false) }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <BrandPanel />
      <div className="relative flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm animate-fade-up">
          <img src="/zigra-horizontal-cor-fundo-escuro.svg" alt="ZIGRA" className="-ml-5 mb-8 h-16 w-auto lg:hidden" />
          <p className="kicker mb-2">{mode === 'criar' ? 'Primeiro acesso' : mode === 'recuperar' ? 'Recuperar acesso' : 'Bem-vindo de volta'}</p>
          <h2 className="mb-8 text-[30px] font-semibold leading-tight tracking-[-0.04em]">
            {mode === 'criar' ? 'Criar conta' : mode === 'recuperar' ? 'Redefinir senha' : 'Entrar no Studio'}
          </h2>
          <form onSubmit={submit} className="flex flex-col gap-4">
            {mode === 'criar' && <Field label="Seu nome"><Input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></Field>}
            <Field label="E-mail"><Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required autoFocus /></Field>
            {mode !== 'recuperar' && (
              <Field label="Senha" hint={mode === 'criar' ? 'Mínimo de 6 caracteres.' : undefined}>
                <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'criar' ? 'new-password' : 'current-password'} required minLength={6} />
              </Field>
            )}
            {msg && <p className={cn('rounded-xl px-3.5 py-2.5 text-[13px]', msg.tone === 'ok' ? 'bg-lime/12 text-lime' : 'bg-coral/12 text-coral')}>{msg.text}</p>}
            <Button type="submit" loading={busy} className="mt-2 h-11">
              {mode === 'criar' ? 'Criar conta' : mode === 'recuperar' ? 'Enviar link' : 'Entrar'}
            </Button>
          </form>
          <div className="mt-6 flex flex-col gap-2 text-[13px] text-offwhite/55">
            {mode !== 'entrar' && <button className="text-left hover:text-lime" onClick={() => { setMode('entrar'); setMsg(null) }}>Já tenho conta · Entrar</button>}
            {mode === 'entrar' && <button className="text-left hover:text-lime" onClick={() => { setMode('recuperar'); setMsg(null) }}>Esqueci minha senha</button>}
            {mode !== 'criar' && <button className="text-left hover:text-lime" onClick={() => { setMode('criar'); setMsg(null) }}>Recebi um convite · Criar conta</button>}
          </div>
        </div>
      </div>
    </div>
  )
}

export function ResetPasswordPage() {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true)
    const { error } = await supabase.auth.updateUser({ password })
    setBusy(false)
    setMsg(error ? { tone: 'err', text: errorMessage(error) } : { tone: 'ok', text: 'Senha atualizada.' })
    if (!error) setTimeout(() => window.location.assign('/'), 900)
  }
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <form onSubmit={submit} className="surface w-full max-w-sm p-8">
        <h2 className="mb-6 text-2xl font-semibold tracking-[-0.03em]">Nova senha</h2>
        <Field label="Senha"><Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required autoFocus /></Field>
        {msg && <p className={cn('mt-4 text-[13px]', msg.tone === 'ok' ? 'text-lime' : 'text-coral')}>{msg.text}</p>}
        <Button type="submit" loading={busy} className="mt-6 w-full">Salvar senha</Button>
      </form>
    </div>
  )
}

export function PendingAccessPage() {
  const { profile, signOut } = useAuth()
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <div className="surface relative w-full max-w-md overflow-hidden p-8 text-center animate-fade-up">
        <div aria-hidden className="z-bar absolute -right-8 top-8 h-2 w-40 bg-roxo" />
        <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full border border-offwhite/15"><Clock className="h-5 w-5 text-lime" /></div>
        <h2 className="text-2xl font-semibold tracking-[-0.03em]">Acesso aguardando liberação</h2>
        <p className="mt-3 text-[14px] leading-relaxed text-offwhite/60">
          Sua conta <b className="text-offwhite">{profile?.email}</b> foi criada, mas ainda não tem um papel na plataforma.
          Peça a um administrador da ZIGRA para liberar seu acesso em <b className="text-offwhite">Equipe</b>.
        </p>
        <Button variant="secondary" className="mt-6" onClick={signOut} icon={<LogOut className="h-4 w-4" />}>Sair</Button>
      </div>
    </div>
  )
}

export function SetupRequiredPage() {
  return (
    <div className="grid min-h-screen place-items-center px-6">
      <div className="surface w-full max-w-lg p-8">
        <img src="/zigra-horizontal-cor-fundo-escuro.svg" alt="ZIGRA" className="-ml-4 mb-4 h-14" />
        <h2 className="text-2xl font-semibold tracking-[-0.03em]">Conecte o banco de dados</h2>
        <p className="mt-3 text-[14px] leading-relaxed text-offwhite/60">
          Defina <code className="text-lime">VITE_SUPABASE_URL</code> e <code className="text-lime">VITE_SUPABASE_ANON_KEY</code> no
          arquivo <code>.env.local</code> (ou nas variáveis de ambiente da Vercel) e aplique as migrações em
          <code> supabase/migrations</code>. O passo a passo está no README da pasta <code>09-PLATAFORMA</code>.
        </p>
      </div>
    </div>
  )
}
