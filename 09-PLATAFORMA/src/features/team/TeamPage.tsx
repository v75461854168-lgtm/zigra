import { useState } from 'react'
import { MailPlus, Pencil, Trash2, UsersRound } from 'lucide-react'
import { Avatar, Badge, Button, Card, EmptyState, Field, Input, Modal, PageHeader, PageLoader, Progress, Select } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useClients, useInvitations, useProjects, useRemove, useSave, useTasks, useTeam } from '@/hooks/data'
import { roleLabel } from '@/lib/labels'
import { clientName, fromNow, todayISO } from '@/lib/format'
import type { Invitation, Profile, UserRole } from '@/lib/types'
import { useAuth } from '@/features/auth/AuthProvider'
import { cn } from '@/lib/cn'

export function TeamPage() {
  const team = useTeam()
  const tasks = useTasks()
  const projects = useProjects()
  const clients = useClients()
  const { isAdmin } = useAuth()
  const [editing, setEditing] = useState<Profile | null>(null)
  const [inviting, setInviting] = useState(false)
  const today = todayISO()

  if (team.isLoading) return <PageLoader />
  const people = team.data ?? []
  const staff = people.filter((p) => ['admin', 'manager', 'member'].includes(p.role))
  const others = people.filter((p) => !['admin', 'manager', 'member'].includes(p.role))
  const open = (tasks.data ?? []).filter((t) => t.status !== 'concluida' && !t.parent_task_id)

  const rows = staff.map((p) => {
    const mine = open.filter((t) => t.assignee_id === p.id)
    const allMine = (tasks.data ?? []).filter((t) => t.assignee_id === p.id)
    const est = mine.reduce((s, t) => s + Number(t.estimate_hours ?? 0), 0)
    const remaining = mine.reduce((s, t) => s + Math.max(0, Number(t.estimate_hours ?? 0) - Number(t.spent_hours ?? 0)), 0)
    const spent = allMine.reduce((s, t) => s + Number(t.spent_hours ?? 0), 0)
    const projs = new Set((projects.data ?? []).filter((x) => x.owner_id === p.id && x.stage !== 'concluido').map((x) => x.id))
    const late = mine.filter((t) => t.due_date && t.due_date < today).length
    const next = mine.filter((t) => t.due_date && t.due_date >= today).sort((a, b) => a.due_date!.localeCompare(b.due_date!))[0]
    return { p, open: mine.length, est, remaining, spent, projects: projs.size, late, next, load: remaining / Math.max(1, Number(p.weekly_capacity_hours)) }
  })
  const unassigned = open.filter((t) => !t.assignee_id).length

  return (
    <div>
      <PageHeader kicker="Pessoas" title="Equipe" description="Capacidade operacional: horas restantes estimadas das tarefas abertas comparadas à capacidade semanal de cada pessoa."
        actions={isAdmin && <Button onClick={() => setInviting(true)} icon={<MailPlus className="h-4 w-4" />}>Convidar</Button>} />

      {unassigned > 0 && <p className="mb-4 inline-flex rounded-full border border-coral/35 bg-coral/10 px-3.5 py-2 text-[13px] text-coral">{unassigned} tarefa{unassigned > 1 ? 's' : ''} aberta{unassigned > 1 ? 's' : ''} sem responsável</p>}

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {rows.map((r) => (
          <article key={r.p.id} className="surface relative overflow-hidden p-5 animate-fade-up">
            <span aria-hidden className={cn('z-bar absolute -right-6 top-7 h-1.5 w-24', r.load > 1 ? 'bg-coral' : r.load > 0.8 ? 'bg-roxo' : 'bg-lime')} />
            <div className="flex items-start gap-3">
              <Avatar name={r.p.full_name ?? r.p.email} size={42} tone={r.p.role === 'admin' ? 'lime' : 'neutral'} />
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-[15px] font-semibold">{r.p.full_name ?? r.p.email}</h3>
                <p className="truncate text-[12px] text-offwhite/50">{[r.p.job_title, r.p.specialty].filter(Boolean).join(' · ') || r.p.email}</p>
                <div className="mt-1.5 flex gap-1.5"><Badge tone={r.p.role === 'admin' ? 'lime' : r.p.role === 'manager' ? 'roxo' : 'neutral'}>{roleLabel[r.p.role]}</Badge>{r.p.status === 'inativo' && <Badge tone="coral">Inativo</Badge>}</div>
              </div>
              {isAdmin && <Button variant="ghost" size="icon" onClick={() => setEditing(r.p)} aria-label="Editar"><Pencil className="h-3.5 w-3.5" /></Button>}
            </div>
            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-[12px]">
                <span className="text-offwhite/55">Carga da semana</span>
                <span className={cn('font-display font-semibold', r.load > 1 && 'text-coral')}>{Math.round(r.load * 100)}%</span>
              </div>
              <Progress value={r.load * 100} tone={r.load > 1 ? 'coral' : r.load > 0.8 ? 'roxo' : 'lime'} />
              <p className="mt-1 text-[11px] text-offwhite/40">{r.remaining.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}h restantes de {Number(r.p.weekly_capacity_hours)}h/semana</p>
            </div>
            <dl className="mt-4 grid grid-cols-4 gap-2 border-t hairline pt-3 text-center">
              <div><dt className="text-[10px] uppercase tracking-wider text-offwhite/40">Tarefas</dt><dd className="font-display text-lg font-semibold">{r.open}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wider text-offwhite/40">Atrasadas</dt><dd className={cn('font-display text-lg font-semibold', r.late && 'text-coral')}>{r.late}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wider text-offwhite/40">Projetos</dt><dd className="font-display text-lg font-semibold">{r.projects}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wider text-offwhite/40">Horas</dt><dd className="font-display text-lg font-semibold">{r.spent.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}</dd></div>
            </dl>
            {r.next && <p className="mt-3 truncate text-[12px] text-offwhite/50">Próximo prazo: <span className="text-offwhite/80">{r.next.title}</span></p>}
          </article>
        ))}
      </div>

      {(isAdmin || others.length > 0) && (
        <div className="mt-8 grid gap-4 xl:grid-cols-2">
          <Card title="Clientes e acessos pendentes" kicker="Portal e liberação">
            {others.length === 0 ? <EmptyState compact icon={<UsersRound className="h-4 w-4" />} title="Nenhum usuário externo ou pendente" /> : (
              <ul className="-my-2">
                {others.map((p) => (
                  <li key={p.id} className="flex items-center gap-3 border-b hairline py-2.5 last:border-0">
                    <Avatar name={p.full_name ?? p.email} size={28} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium">{p.full_name ?? p.email}</p>
                      <p className="truncate text-[11px] text-offwhite/45">{p.email}{p.client_id && ` · ${clientName(clients.data?.find((c) => c.id === p.client_id))}`}</p>
                    </div>
                    <Badge tone={p.role === 'pending' ? 'coral' : 'roxo'}>{roleLabel[p.role]}</Badge>
                    {isAdmin && <Button size="sm" variant="secondary" onClick={() => setEditing(p)}>{p.role === 'pending' ? 'Liberar' : 'Editar'}</Button>}
                  </li>
                ))}
              </ul>
            )}
          </Card>
          {isAdmin && <InvitationsCard />}
        </div>
      )}

      <EditUser profile={editing} onClose={() => setEditing(null)} />
      <InviteModal open={inviting} onClose={() => setInviting(false)} />
    </div>
  )
}

function EditUser({ profile, onClose }: { profile: Profile | null; onClose: () => void }) {
  const save = useSave<Partial<Profile>>('profiles')
  const clients = useClients()
  const toast = useToast()
  const [v, setV] = useState<Record<string, string>>({})
  const key = profile?.id
  const [lastKey, setLastKey] = useState<string | undefined>()
  if (key !== lastKey) {
    setLastKey(key)
    if (profile) setV({ full_name: profile.full_name ?? '', job_title: profile.job_title ?? '', specialty: profile.specialty ?? '', role: profile.role === 'pending' ? 'member' : profile.role, status: profile.status, client_id: profile.client_id ?? '', weekly_capacity_hours: String(profile.weekly_capacity_hours) })
  }
  if (!profile) return null
  const set = (k: string) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }))
  async function submit() {
    if (v.role === 'client' && !v.client_id) return toast.error('Escolha o cliente deste usuário.')
    const cap = Number(v.weekly_capacity_hours.replace(',', '.'))
    if (!Number.isFinite(cap) || cap < 0 || cap > 80) return toast.error('Capacidade semanal entre 0 e 80 horas.')
    try {
      await save.mutateAsync({ id: profile!.id, full_name: v.full_name || null, job_title: v.job_title || null, specialty: v.specialty || null,
        role: v.role as UserRole, status: v.status as Profile['status'], client_id: v.role === 'client' ? v.client_id : null, weekly_capacity_hours: cap })
      toast.success('Usuário atualizado.'); onClose()
    } catch (e) { toast.error(e) }
  }
  return (
    <Modal open onClose={onClose} kicker="Permissões" title={profile.full_name ?? profile.email} width="max-w-lg"
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={submit} loading={save.isPending}>Salvar</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" className="sm:col-span-2"><Input value={v.full_name} onChange={set('full_name')} /></Field>
        <Field label="Cargo"><Input value={v.job_title} onChange={set('job_title')} /></Field>
        <Field label="Especialidade"><Input value={v.specialty} onChange={set('specialty')} /></Field>
        <Field label="Papel" hint="Gestores veem o financeiro; equipe opera clientes, projetos e tarefas.">
          <Select value={v.role} onChange={set('role')}>
            {(['admin', 'manager', 'member', 'client', 'pending'] as UserRole[]).map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
          </Select>
        </Field>
        <Field label="Status">
          <Select value={v.status} onChange={set('status')}><option value="ativo">Ativo</option><option value="inativo">Inativo</option></Select>
        </Field>
        {v.role === 'client' && (
          <Field label="Cliente vinculado" className="sm:col-span-2" hint="O usuário verá apenas os dados deste cliente.">
            <Select value={v.client_id} onChange={set('client_id')}>
              <option value="">Selecione</option>
              {(clients.data ?? []).map((c) => <option key={c.id} value={c.id}>{clientName(c)}</option>)}
            </Select>
          </Field>
        )}
        <Field label="Capacidade semanal (h)"><Input value={v.weekly_capacity_hours} onChange={set('weekly_capacity_hours')} inputMode="decimal" /></Field>
      </div>
    </Modal>
  )
}

function InviteModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const save = useSave<Partial<Invitation>>('invitations')
  const clients = useClients()
  const { profile } = useAuth()
  const toast = useToast()
  const [v, setV] = useState({ email: '', role: 'member', client_id: '', job_title: '' })
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }))
  async function submit() {
    if (!/^\S+@\S+\.\S+$/.test(v.email)) return toast.error('Informe um e-mail válido.')
    if (v.role === 'client' && !v.client_id) return toast.error('Escolha o cliente.')
    try {
      await save.mutateAsync({ email: v.email.trim().toLowerCase(), role: v.role as UserRole, client_id: v.role === 'client' ? v.client_id : null, job_title: v.job_title || null, invited_by: profile?.id } as Partial<Invitation>)
      toast.success('Convite registrado. Envie o link de acesso da plataforma para a pessoa criar a conta com este e-mail.')
      setV({ email: '', role: 'member', client_id: '', job_title: '' }); onClose()
    } catch (e) { toast.error(e) }
  }
  return (
    <Modal open={open} onClose={onClose} kicker="Acesso" title="Convidar pessoa" width="max-w-lg"
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={submit} loading={save.isPending}>Registrar convite</Button></>}>
      <p className="mb-4 text-[13px] text-offwhite/55">Quando a pessoa criar a conta com este e-mail, o papel abaixo é aplicado automaticamente. Contas criadas sem convite ficam aguardando liberação.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="E-mail" className="sm:col-span-2"><Input type="email" value={v.email} onChange={set('email')} autoFocus /></Field>
        <Field label="Papel">
          <Select value={v.role} onChange={set('role')}>
            <option value="member">Equipe</option><option value="manager">Gestor</option><option value="admin">Administrador</option><option value="client">Cliente (portal)</option>
          </Select>
        </Field>
        <Field label="Cargo"><Input value={v.job_title} onChange={set('job_title')} /></Field>
        {v.role === 'client' && (
          <Field label="Cliente" className="sm:col-span-2">
            <Select value={v.client_id} onChange={set('client_id')}>
              <option value="">Selecione</option>
              {(clients.data ?? []).map((c) => <option key={c.id} value={c.id}>{clientName(c)}</option>)}
            </Select>
          </Field>
        )}
      </div>
    </Modal>
  )
}

function InvitationsCard() {
  const q = useInvitations()
  const remove = useRemove('invitations')
  const toast = useToast()
  const pending = (q.data ?? []).filter((i) => !i.accepted_at)
  return (
    <Card title="Convites pendentes" kicker="Aguardando cadastro">
      {pending.length === 0 ? <EmptyState compact title="Nenhum convite pendente" /> : (
        <ul className="-my-2">
          {pending.map((i) => (
            <li key={i.id} className="flex items-center gap-3 border-b hairline py-2.5 last:border-0">
              <div className="min-w-0 flex-1"><p className="truncate text-[13px]">{i.email}</p><p className="text-[11px] text-offwhite/40">{roleLabel[i.role]} · {fromNow(i.created_at)}</p></div>
              <Button variant="ghost" size="icon" aria-label="Revogar convite" onClick={() => remove.mutate(i.id, { onSuccess: () => toast.success('Convite revogado.'), onError: toast.error })}><Trash2 className="h-3.5 w-3.5" /></Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
