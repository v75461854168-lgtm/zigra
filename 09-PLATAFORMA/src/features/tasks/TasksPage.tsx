import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Check, Clock, Columns3, List, ListChecks, MessageSquare, Plus, Search } from 'lucide-react'
import { Avatar, Badge, Button, EmptyState, Input, PageHeader, PageLoader, Segmented, Select } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useClients, useSave, useStaff, useTasks, type TaskWithRefs } from '@/hooks/data'
import { priority, taskStatuses, taskStatusLabel, taskStatusTone } from '@/lib/labels'
import { clientName, dueLabel, todayISO } from '@/lib/format'
import { supabase } from '@/lib/supabase'
import type { Task, TaskStatus } from '@/lib/types'
import { useAuth } from '@/features/auth/AuthProvider'
import { useCreate } from '@/features/create/CreateProvider'
import { cn } from '@/lib/cn'

type Scope = 'todas' | 'minhas' | 'atrasadas'
type Group = 'status' | 'cliente' | 'responsavel'

export function TasksPage() {
  const [params, setParams] = useSearchParams()
  const scope = (params.get('visao') as Scope) ?? 'todas'
  const layout = params.get('layout') === 'lista' ? 'lista' : 'kanban'
  const setParam = (k: string, v: string) => setParams((p) => { p.set(k, v); return p }, { replace: true })
  const { profile } = useAuth()
  const tasks = useTasks()
  const clients = useClients()
  const staff = useStaff()
  const { newTask } = useCreate()
  const [q, setQ] = useState('')
  const [clientId, setClientId] = useState('')
  const [assigneeId, setAssigneeId] = useState('')
  const [prio, setPrio] = useState('')
  const [group, setGroup] = useState<Group>('status')
  const today = todayISO()

  const top = useMemo(() => (tasks.data ?? []).filter((t) => !t.parent_task_id), [tasks.data])
  const subsOf = useMemo(() => {
    const m = new Map<string, { total: number; done: number }>()
    for (const t of tasks.data ?? []) if (t.parent_task_id) {
      const x = m.get(t.parent_task_id) ?? { total: 0, done: 0 }
      x.total++; if (t.status === 'concluida') x.done++
      m.set(t.parent_task_id, x)
    }
    return m
  }, [tasks.data])

  const list = top.filter((t) =>
    (scope !== 'minhas' || t.assignee_id === profile?.id)
    && (scope !== 'atrasadas' || (t.status !== 'concluida' && !!t.due_date && t.due_date < today))
    && (!clientId || t.client_id === clientId) && (!assigneeId || t.assignee_id === assigneeId) && (!prio || t.priority === prio)
    && (!q || t.title.toLowerCase().includes(q.toLowerCase())))

  const counts = {
    todas: top.length,
    minhas: top.filter((t) => t.assignee_id === profile?.id && t.status !== 'concluida').length,
    atrasadas: top.filter((t) => t.status !== 'concluida' && t.due_date && t.due_date < today).length,
  }

  if (tasks.isLoading) return <PageLoader />

  return (
    <div>
      <PageHeader kicker="Operação" title="Tarefas" description="Arraste entre colunas para mudar o status. Clique para ver detalhes, subtarefas, horas e comentários."
        actions={<Button onClick={() => newTask()} icon={<Plus className="h-4 w-4" />}>Nova tarefa</Button>} />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {([['todas', 'Todas'], ['minhas', 'Minhas tarefas'], ['atrasadas', 'Atrasadas']] as const).map(([k, label]) => (
          <button key={k} onClick={() => setParam('visao', k)}
            className={cn('h-9 rounded-full border px-3.5 text-[13px] transition-colors',
              scope === k ? (k === 'atrasadas' ? 'border-coral bg-coral font-semibold text-carvao' : 'border-offwhite bg-offwhite font-semibold text-carvao') : 'border-offwhite/12 text-offwhite/60 hover:border-offwhite/30')}>
            {label} <span className="opacity-60">{counts[k]}</span>
          </button>
        ))}
        <Segmented className="ml-auto" value={layout} onChange={(v) => setParam('layout', v)}
          options={[{ value: 'kanban', label: 'Kanban', icon: <Columns3 className="h-3.5 w-3.5" /> }, { value: 'lista', label: 'Lista', icon: <List className="h-3.5 w-3.5" /> }]} />
      </div>
      <div className="mb-5 flex flex-wrap gap-2">
        <div className="relative w-full sm:w-56">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-offwhite/35" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar tarefa" className="h-9 py-1.5 pl-9" />
        </div>
        <Select value={clientId} onChange={(e) => setClientId(e.target.value)} className="h-9 w-44 py-1.5 text-[13px]" aria-label="Cliente">
          <option value="">Todos os clientes</option>
          {(clients.data ?? []).map((c) => <option key={c.id} value={c.id}>{clientName(c)}</option>)}
        </Select>
        <Select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="h-9 w-44 py-1.5 text-[13px]" aria-label="Responsável">
          <option value="">Todos os responsáveis</option>
          {staff.data.map((p) => <option key={p.id} value={p.id}>{p.full_name ?? p.email}</option>)}
        </Select>
        <Select value={prio} onChange={(e) => setPrio(e.target.value)} className="h-9 w-36 py-1.5 text-[13px]" aria-label="Prioridade">
          <option value="">Prioridade</option>
          {Object.entries(priority).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
        </Select>
        {layout === 'lista' && (
          <Select value={group} onChange={(e) => setGroup(e.target.value as Group)} className="h-9 w-48 py-1.5 text-[13px]" aria-label="Agrupar por">
            <option value="status">Agrupar por status</option>
            <option value="cliente">Agrupar por cliente</option>
            <option value="responsavel">Agrupar por responsável</option>
          </Select>
        )}
      </div>

      {top.length === 0 ? (
        <div className="surface"><EmptyState icon={<ListChecks className="h-5 w-5" />} title="Nenhuma tarefa ainda" description="Crie tarefas avulsas ou dentro de um projeto."
          action={<Button onClick={() => newTask()} icon={<Plus className="h-4 w-4" />}>Criar tarefa</Button>} /></div>
      ) : layout === 'kanban' ? <TaskKanban tasks={list} subsOf={subsOf} />
        : <TaskList tasks={list} group={group} subsOf={subsOf} />}
    </div>
  )
}

type Subs = Map<string, { total: number; done: number }>

function TaskCard({ t, subs, draggable }: { t: TaskWithRefs; subs?: { total: number; done: number }; draggable?: boolean }) {
  const { openTask } = useCreate()
  const staff = useStaff()
  const a = staff.data.find((p) => p.id === t.assignee_id)
  const due = dueLabel(t.due_date, t.status === 'concluida')
  return (
    <article draggable={draggable} onDragStart={(e) => { e.dataTransfer.setData('text/plain', t.id); e.dataTransfer.effectAllowed = 'move' }}
      onClick={() => openTask(t.id)}
      className="group relative cursor-pointer rounded-2xl border border-offwhite/8 bg-ink-800 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-offwhite/20">
      <span aria-hidden className="absolute left-0 top-3 h-5 w-[3px] rounded-r" style={{ background: t.client?.color ?? '#3A3A38' }} />
      <p className="kicker mb-1 truncate text-[10px]">{t.client ? clientName(t.client) : 'Interno'}{t.project && ` · ${t.project.name}`}</p>
      <h4 className={cn('text-[13.5px] font-medium leading-snug', t.status === 'concluida' && 'text-offwhite/45 line-through')}>{t.title}</h4>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {t.priority !== 'media' && <Badge tone={priority[t.priority].tone}>{priority[t.priority].label}</Badge>}
        {subs && <span className="inline-flex items-center gap-1 text-[11px] text-offwhite/45"><Check className="h-3 w-3" />{subs.done}/{subs.total}</span>}
        {t.estimate_hours != null && <span className={cn('inline-flex items-center gap-1 text-[11px]', Number(t.spent_hours) > Number(t.estimate_hours) ? 'text-coral' : 'text-offwhite/45')}><Clock className="h-3 w-3" />{Number(t.spent_hours)}/{Number(t.estimate_hours)}h</span>}
      </div>
      <div className="mt-3 flex items-center justify-between">
        {due ? <span className={cn('text-[11px]', due.tone === 'coral' ? 'font-semibold text-coral' : due.tone === 'roxo' ? 'text-[#a59cff]' : 'text-offwhite/45')}>{due.text}</span> : <span />}
        {a && <Avatar name={a.full_name ?? a.email} size={22} />}
      </div>
    </article>
  )
}

function TaskKanban({ tasks, subsOf }: { tasks: TaskWithRefs[]; subsOf: Subs }) {
  const qc = useQueryClient()
  const toast = useToast()
  const { newTask } = useCreate()
  const [over, setOver] = useState<TaskStatus | null>(null)

  async function move(id: string, status: TaskStatus) {
    const t = tasks.find((x) => x.id === id)
    if (!t || t.status === status) return
    const key = ['tasks', {}]
    const prev = qc.getQueryData<TaskWithRefs[]>(key)
    qc.setQueryData<TaskWithRefs[]>(key, (xs) => xs?.map((x) => (x.id === id ? { ...x, status } : x)))
    const { error } = await supabase.from('tasks').update({ status, position: Date.now() / 1e6 }).eq('id', id)
    if (error) { qc.setQueryData(key, prev); toast.error(error) }
    ;['tasks', 'projects', 'activity', 'automation_runs'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }))
  }

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex gap-3">
        {taskStatuses.map((s) => {
          const items = tasks.filter((t) => t.status === s.key)
          return (
            <section key={s.key}
              onDragOver={(e) => { e.preventDefault(); setOver(s.key) }} onDragLeave={() => setOver((o) => (o === s.key ? null : o))}
              onDrop={(e) => { e.preventDefault(); setOver(null); move(e.dataTransfer.getData('text/plain'), s.key) }}
              className={cn('flex w-[284px] shrink-0 flex-col rounded-2xl border p-2 transition-colors',
                over === s.key ? 'border-lime/60 bg-lime/[0.04]' : 'border-offwhite/6 bg-ink-950/60')}>
              <header className="flex items-center justify-between px-2 pb-2 pt-1.5">
                <h3 className="flex items-center gap-2 text-[13px] font-semibold">
                  <span className={cn('h-2 w-2 rounded-full', s.tone === 'lime' ? 'bg-lime' : s.tone === 'coral' ? 'bg-coral' : s.tone === 'roxo' ? 'bg-roxo' : 'bg-offwhite/35')} />
                  {s.label}<span className="font-normal text-offwhite/40">{items.length}</span>
                </h3>
                <button onClick={() => newTask({ status: s.key })} className="rounded-full p-1 text-offwhite/35 hover:bg-offwhite/8 hover:text-offwhite" aria-label={`Nova tarefa em ${s.label}`}><Plus className="h-3.5 w-3.5" /></button>
              </header>
              <div className="flex min-h-[120px] flex-col gap-2">
                {items.map((t) => <TaskCard key={t.id} t={t} subs={subsOf.get(t.id)} draggable />)}
                {items.length === 0 && <p className="px-2 py-6 text-center text-[12px] text-offwhite/25">Solte uma tarefa aqui</p>}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

function TaskList({ tasks, group, subsOf }: { tasks: TaskWithRefs[]; group: Group; subsOf: Subs }) {
  const staff = useStaff()
  const save = useSave<Partial<Task>>('tasks')
  const toast = useToast()
  const { openTask } = useCreate()
  const keyOf = (t: TaskWithRefs) => group === 'status' ? t.status : group === 'cliente' ? (t.client_id ?? 'interno') : (t.assignee_id ?? 'ninguem')
  const labelOf = (k: string, t?: TaskWithRefs) => group === 'status' ? taskStatusLabel[k as TaskStatus]
    : group === 'cliente' ? (k === 'interno' ? 'Interno' : clientName(t?.client))
    : (k === 'ninguem' ? 'Sem responsável' : staff.data.find((p) => p.id === k)?.full_name ?? 'Usuário')
  const groups = new Map<string, TaskWithRefs[]>()
  const order = group === 'status' ? taskStatuses.map((s) => s.key as string) : []
  for (const k of order) groups.set(k, [])
  for (const t of [...tasks].sort((a, b) => (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999'))) {
    const k = keyOf(t); groups.set(k, [...(groups.get(k) ?? []), t])
  }

  if (tasks.length === 0) return <div className="surface"><EmptyState title="Nenhuma tarefa com esses filtros" /></div>
  return (
    <div className="flex flex-col gap-4">
      {[...groups.entries()].filter(([, xs]) => xs.length).map(([k, xs]) => (
        <section key={k} className="surface overflow-hidden animate-fade-up">
          <header className="flex items-center gap-2 border-b hairline px-5 py-3">
            {group === 'status' && <Badge tone={taskStatusTone[k as TaskStatus]} dot>{labelOf(k)}</Badge>}
            {group !== 'status' && <h3 className="text-[14px] font-semibold">{labelOf(k, xs[0])}</h3>}
            <span className="text-[12px] text-offwhite/40">{xs.length}</span>
            {group === 'responsavel' && <span className="ml-auto text-[12px] text-offwhite/45">{xs.reduce((s, t) => s + Number(t.estimate_hours ?? 0), 0).toLocaleString('pt-BR')}h estimadas</span>}
          </header>
          <ul>
            {xs.map((t) => {
              const due = dueLabel(t.due_date, t.status === 'concluida')
              const a = staff.data.find((p) => p.id === t.assignee_id)
              const subs = subsOf.get(t.id)
              return (
                <li key={t.id} className="flex items-center gap-3 border-b hairline px-5 py-2.5 last:border-0 hover:bg-offwhite/[0.03]">
                  <button onClick={() => save.mutate({ id: t.id, status: t.status === 'concluida' ? 'a_fazer' : 'concluida' }, { onError: toast.error })} aria-label="Concluir"
                    className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-full border-2', t.status === 'concluida' ? 'border-lime bg-lime text-carvao' : 'border-offwhite/25 hover:border-lime')}>
                    {t.status === 'concluida' && <Check className="h-3 w-3" strokeWidth={3} />}
                  </button>
                  <button onClick={() => openTask(t.id)} className="min-w-0 flex-1 text-left">
                    <span className={cn('block truncate text-[13px]', t.status === 'concluida' && 'text-offwhite/40 line-through')}>{t.title}</span>
                    <span className="block truncate text-[11px] text-offwhite/40">{t.client ? clientName(t.client) : 'Interno'}{t.project && ` · ${t.project.name}`}{subs && ` · ${subs.done}/${subs.total} subtarefas`}</span>
                  </button>
                  {group !== 'status' && <Badge tone={taskStatusTone[t.status]} className="hidden sm:inline-flex">{taskStatusLabel[t.status]}</Badge>}
                  <Badge tone={priority[t.priority].tone} className="hidden md:inline-flex">{priority[t.priority].label}</Badge>
                  <span className={cn('hidden w-24 text-right text-[12px] md:block', due?.tone === 'coral' ? 'text-coral' : 'text-offwhite/50')}>{due?.text ?? '—'}</span>
                  {a ? <Avatar name={a.full_name ?? a.email} size={24} /> : <span className="w-6" />}
                  <button onClick={() => openTask(t.id)} className="hidden text-offwhite/30 hover:text-offwhite lg:block" aria-label="Comentários"><MessageSquare className="h-3.5 w-3.5" /></button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
