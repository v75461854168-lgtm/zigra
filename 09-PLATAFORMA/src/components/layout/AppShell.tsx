import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ChevronsLeft, ChevronsRight, FolderKanban, ListChecks, LogOut, Menu, Plus, Users, X } from 'lucide-react'
import { Avatar, Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { roleLabel } from '@/lib/labels'
import { NAV } from './nav'
import { useAuth } from '@/features/auth/AuthProvider'
import { CreateProvider, useCreate } from '@/features/create/CreateProvider'
import { GlobalSearch } from '@/features/search/GlobalSearch'
import { NotificationsMenu } from '@/features/notifications/NotificationsMenu'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { todayISO } from '@/lib/format'

function Sidebar({ collapsed, onToggle, mobileOpen, onCloseMobile }: {
  collapsed: boolean; onToggle: () => void; mobileOpen: boolean; onCloseMobile: () => void
}) {
  const { isManager, profile } = useAuth()
  const items = NAV.filter((n) => !n.managerOnly || isManager)
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-30 bg-ink-950/70 lg:hidden" onClick={onCloseMobile} />}
      <aside className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-offwhite/8 bg-ink-950 transition-[width,transform] duration-300 ease-[var(--ease-zigra)]',
        collapsed ? 'lg:w-[76px]' : 'lg:w-[248px]',
        'w-[264px]', mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      )}>
        <div className={cn('relative flex h-16 shrink-0 items-center border-b border-offwhite/8', collapsed ? 'lg:justify-center lg:px-0' : '', 'px-5')}>
          <NavLink to="/" className="flex items-center" aria-label="ZIGRA Studio — início">
            {/* Logotipo oficial (02-BRANDING/logotipos) — não redesenhar */}
            <img src="/zigra-horizontal-cor-fundo-escuro.svg" alt="ZIGRA Creative Marketing Studio" className={cn('-ml-4 h-[54px] w-auto', collapsed && 'lg:hidden')} />
            <img src="/zigra-simbolo-cor-fundo-escuro.svg" alt="ZIGRA" className={cn('hidden h-11 w-auto', collapsed && 'lg:block')} />
          </NavLink>
          <button onClick={onCloseMobile} className="ml-auto text-offwhite/50 lg:hidden" aria-label="Fechar menu"><X className="h-5 w-5" /></button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Menu principal">
          <ul className="flex flex-col gap-0.5">
            {items.map((n) => (
              <li key={n.to}>
                <NavLink to={n.to} end={n.to === '/'} onClick={onCloseMobile} title={collapsed ? n.label : undefined}
                  className={({ isActive }) => cn(
                    'group relative flex h-10 items-center gap-3 rounded-xl px-3 text-[13.5px] transition-colors',
                    collapsed && 'lg:justify-center lg:px-0',
                    isActive ? 'bg-offwhite/[0.07] font-semibold text-offwhite' : 'text-offwhite/55 hover:bg-offwhite/[0.04] hover:text-offwhite',
                  )}>
                  {({ isActive }) => (<>
                    {isActive && <span aria-hidden className="absolute -left-3 top-2 h-6 w-[3px] rounded-r bg-lime" />}
                    <n.icon className={cn('h-[18px] w-[18px] shrink-0', isActive && (n.to === '/zigra-ai' ? 'text-roxo' : 'text-lime'))} strokeWidth={isActive ? 2.2 : 1.8} />
                    <span className={cn('flex-1 truncate', collapsed && 'lg:hidden')}>{n.label}</span>
                    {!n.ready && <span className={cn('rounded-full border border-offwhite/12 px-1.5 text-[9.5px] font-medium text-offwhite/35', collapsed && 'lg:hidden')}>F{n.phase}</span>}
                  </>)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-offwhite/8 p-3">
          <div className={cn('flex items-center gap-3 rounded-xl px-2 py-2', collapsed && 'lg:justify-center lg:px-0')}>
            <Avatar name={profile?.full_name ?? profile?.email} size={32} tone="lime" />
            <div className={cn('min-w-0 flex-1', collapsed && 'lg:hidden')}>
              <p className="truncate text-[13px] font-semibold">{profile?.full_name ?? profile?.email}</p>
              <p className="truncate text-[11px] text-offwhite/45">{profile?.job_title ?? (profile ? roleLabel[profile.role] : '')}</p>
            </div>
          </div>
          <button onClick={onToggle} className="mt-1 hidden h-9 w-full items-center justify-center gap-2 rounded-xl text-[12px] text-offwhite/40 hover:bg-offwhite/[0.04] hover:text-offwhite lg:flex"
            aria-label={collapsed ? 'Expandir menu' : 'Recolher menu'}>
            {collapsed ? <ChevronsRight className="h-4 w-4" /> : <><ChevronsLeft className="h-4 w-4" />Recolher</>}
          </button>
        </div>
      </aside>
    </>
  )
}

function CreateMenu() {
  const [open, setOpen] = useState(false)
  const { newClient, newProject, newTask } = useCreate()
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])
  const items = [
    { label: 'Tarefa', hint: 'T', icon: ListChecks, run: () => newTask() },
    { label: 'Projeto', hint: 'P', icon: FolderKanban, run: () => newProject() },
    { label: 'Cliente', hint: 'C', icon: Users, run: () => newClient() },
  ]
  return (
    <div className="relative" ref={box}>
      <Button onClick={() => setOpen((o) => !o)} icon={<Plus className="h-4 w-4" strokeWidth={2.5} />} aria-haspopup="menu" aria-expanded={open}>
        <span className="hidden sm:inline">Criar</span>
      </Button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-30 w-52 overflow-hidden rounded-2xl border border-offwhite/12 bg-ink-800 p-1.5 shadow-2xl animate-pop">
          {items.map((i) => (
            <button key={i.label} role="menuitem" onClick={() => { setOpen(false); i.run() }}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] hover:bg-offwhite/6">
              <i.icon className="h-4 w-4 text-lime" />
              <span className="flex-1">{i.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function PendingIndicator() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const q = useQuery({
    queryKey: ['tasks', 'pending-count', profile?.id],
    enabled: !!profile,
    queryFn: async () => {
      const base = () => supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('assignee_id', profile!.id).neq('status', 'concluida')
      const [all, late] = await Promise.all([base(), base().lt('due_date', todayISO())])
      return { all: all.count ?? 0, late: late.count ?? 0 }
    },
  })
  if (!q.data) return null
  return (
    <button onClick={() => navigate('/tarefas?visao=minhas')} title="Minhas tarefas pendentes"
      className="hidden h-10 items-center gap-2 rounded-full border border-offwhite/10 px-3.5 text-[12px] text-offwhite/70 hover:border-offwhite/25 md:flex">
      <ListChecks className="h-4 w-4" />
      <span><b className="font-display text-offwhite">{q.data.all}</b> pendentes</span>
      {q.data.late > 0 && <span className="rounded-full bg-coral px-1.5 text-[11px] font-bold text-carvao">{q.data.late} atrasadas</span>}
    </button>
  )
}

function ProfileMenu() {
  const { profile, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])
  return (
    <div className="relative" ref={box}>
      <button onClick={() => setOpen((o) => !o)} aria-label="Perfil" className="rounded-full"><Avatar name={profile?.full_name ?? profile?.email} size={36} tone="lime" /></button>
      {open && (
        <div className="absolute right-0 top-12 z-30 w-60 overflow-hidden rounded-2xl border border-offwhite/12 bg-ink-800 shadow-2xl animate-pop">
          <div className="border-b hairline px-4 py-3">
            <p className="truncate text-[13px] font-semibold">{profile?.full_name}</p>
            <p className="truncate text-[12px] text-offwhite/45">{profile?.email}</p>
            {profile && <p className="kicker mt-2 text-lime/80">{roleLabel[profile.role]}</p>}
          </div>
          <button onClick={signOut} className="flex w-full items-center gap-2 px-4 py-3 text-left text-[13px] text-offwhite/70 hover:bg-offwhite/5 hover:text-coral">
            <LogOut className="h-4 w-4" /> Sair
          </button>
        </div>
      )}
    </div>
  )
}

export function AppShell() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('zg:sidebar') === 'collapsed')
  const [mobileOpen, setMobileOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => { localStorage.setItem('zg:sidebar', collapsed ? 'collapsed' : 'expanded') }, [collapsed])
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])

  return (
    <CreateProvider>
      <div className="min-h-full">
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((c) => !c)} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
        <div className={cn('flex min-h-screen flex-col transition-[padding] duration-300 ease-[var(--ease-zigra)]', collapsed ? 'lg:pl-[76px]' : 'lg:pl-[248px]')}>
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-offwhite/8 bg-carvao/90 px-4 backdrop-blur-md sm:px-6">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Abrir menu"><Menu className="h-5 w-5" /></Button>
            <GlobalSearch />
            <div className="ml-auto flex items-center gap-2">
              <PendingIndicator />
              <CreateMenu />
              <NotificationsMenu />
              <ProfileMenu />
            </div>
          </header>
          <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </CreateProvider>
  )
}
