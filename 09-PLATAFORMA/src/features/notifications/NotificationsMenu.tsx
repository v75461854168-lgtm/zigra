import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { Button, EmptyState } from '@/components/ui'
import { useInvalidate, useNotifications } from '@/hooks/data'
import { supabase } from '@/lib/supabase'
import { fromNow } from '@/lib/format'
import { cn } from '@/lib/cn'
import { useAuth } from '@/features/auth/AuthProvider'

export function NotificationsMenu() {
  const { profile, isStaff } = useAuth()
  const q = useNotifications(profile?.id)
  const invalidate = useInvalidate()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const unread = (q.data ?? []).filter((n) => !n.read_at).length

  // Alertas de prazo (idempotente) + tempo real
  useEffect(() => {
    if (!profile) return
    if (isStaff) supabase.rpc('generate_deadline_alerts').then(() => invalidate(['notifications']))
    const ch = supabase.channel(`notif-${profile.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${profile.id}` }, () => invalidate(['notifications']))
      .subscribe()
    return () => { supabase.removeChannel(ch) }
  }, [profile?.id, isStaff]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])

  async function markAll() {
    await supabase.from('notifications').update({ read_at: new Date().toISOString() }).is('read_at', null).eq('user_id', profile!.id)
    invalidate(['notifications'])
  }
  async function openOne(id: string, link: string | null) {
    await supabase.from('notifications').update({ read_at: new Date().toISOString() }).eq('id', id)
    invalidate(['notifications'])
    setOpen(false)
    if (link) navigate(link)
  }

  return (
    <div className="relative" ref={box}>
      <Button variant="ghost" size="icon" onClick={() => setOpen((o) => !o)} aria-label={`Notificações${unread ? `, ${unread} novas` : ''}`} className="relative">
        <Bell className="h-[18px] w-[18px]" />
        {unread > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-coral px-1 text-[10px] font-bold text-carvao">{unread > 9 ? '9+' : unread}</span>}
      </Button>
      {open && (
        <div className="absolute right-0 top-12 z-30 w-[min(380px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-offwhite/12 bg-ink-800 shadow-2xl animate-pop">
          <header className="flex items-center justify-between border-b hairline px-4 py-3">
            <p className="font-display text-[14px] font-semibold">Notificações</p>
            {unread > 0 && <button onClick={markAll} className="flex items-center gap-1 text-[12px] text-offwhite/55 hover:text-lime"><CheckCheck className="h-3.5 w-3.5" />Marcar todas como lidas</button>}
          </header>
          {(q.data ?? []).length === 0 ? <EmptyState compact icon={<Bell className="h-4 w-4" />} title="Tudo em dia" description="Avisos de prazos, atribuições e aprovações aparecem aqui." />
            : <ul className="max-h-[60vh] overflow-y-auto">
                {q.data!.map((n) => (
                  <li key={n.id}>
                    <button onClick={() => openOne(n.id, n.link)} className={cn('flex w-full gap-3 border-b hairline px-4 py-3 text-left hover:bg-offwhite/4', !n.read_at && 'bg-offwhite/[0.03]')}>
                      <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read_at ? 'bg-transparent' : n.kind.includes('atras') ? 'bg-coral' : 'bg-lime')} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[13px] font-semibold">{n.title}</span>
                        {n.body && <span className="block truncate text-[12px] text-offwhite/55">{n.body}</span>}
                        <span className="text-[11px] text-offwhite/35">{fromNow(n.created_at)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>}
        </div>
      )}
    </div>
  )
}
