import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
  addMonths, differenceInCalendarDays, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, max as maxDate,
  min as minDate, startOfMonth, startOfWeek, addDays,
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CalendarDays, Columns3, FolderKanban, GanttChart, List, Plus, Search } from 'lucide-react'
import { Avatar, Badge, Button, EmptyState, Input, PageHeader, PageLoader, Progress, Segmented, Select } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useClients, useProjects, useStaff, type ProjectWithClient } from '@/hooks/data'
import { priority, projectStages, stageLabel } from '@/lib/labels'
import { clientName, dueLabel, money, shortDate, toDate, todayISO } from '@/lib/format'
import { supabase } from '@/lib/supabase'
import type { ProjectStage } from '@/lib/types'
import { useCreate } from '@/features/create/CreateProvider'
import { cn } from '@/lib/cn'

type View = 'kanban' | 'lista' | 'calendario' | 'timeline'

export function ProjectsPage() {
  const [params, setParams] = useSearchParams()
  const view = (params.get('visao') as View) ?? 'kanban'
  const setView = (v: View) => setParams((p) => { p.set('visao', v); return p }, { replace: true })
  const projects = useProjects()
  const clients = useClients()
  const staff = useStaff()
  const { newProject } = useCreate()
  const [q, setQ] = useState('')
  const [clientId, setClientId] = useState('')
  const [ownerId, setOwnerId] = useState('')
  const [prio, setPrio] = useState('')
  const [showDone, setShowDone] = useState(true)

  const list = useMemo(() => (projects.data ?? []).filter((p) =>
    (!clientId || p.client_id === clientId) && (!ownerId || p.owner_id === ownerId) && (!prio || p.priority === prio)
    && (!q || p.name.toLowerCase().includes(q.toLowerCase()))
    && (showDone || p.stage !== 'concluido')), [projects.data, clientId, ownerId, prio, q, showDone])

  if (projects.isLoading) return <PageLoader />

  return (
    <div>
      <PageHeader kicker="Gestão" title="Projetos" description={`${list.length} projeto${list.length === 1 ? '' : 's'} · arraste os cards entre as etapas para atualizar o fluxo.`}
        actions={<Button onClick={() => newProject()} icon={<Plus className="h-4 w-4" />}>Novo projeto</Button>} />

      <div className="mb-5 flex flex-col gap-2 lg:flex-row lg:items-center">
        <Segmented value={view} onChange={setView} options={[
          { value: 'kanban', label: 'Kanban', icon: <Columns3 className="h-3.5 w-3.5" /> },
          { value: 'lista', label: 'Lista', icon: <List className="h-3.5 w-3.5" /> },
          { value: 'calendario', label: 'Calendário', icon: <CalendarDays className="h-3.5 w-3.5" /> },
          { value: 'timeline', label: 'Timeline', icon: <GanttChart className="h-3.5 w-3.5" /> },
        ]} />
        <div className="flex flex-1 flex-wrap gap-2 lg:justify-end">
          <div className="relative w-full sm:w-52">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-offwhite/35" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar projeto" className="h-9 py-1.5 pl-9" />
          </div>
          <Select value={clientId} onChange={(e) => setClientId(e.target.value)} className="h-9 w-44 py-1.5 text-[13px]" aria-label="Cliente">
            <option value="">Todos os clientes</option>
            {(clients.data ?? []).map((c) => <option key={c.id} value={c.id}>{clientName(c)}</option>)}
          </Select>
          <Select value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className="h-9 w-40 py-1.5 text-[13px]" aria-label="Responsável">
            <option value="">Responsável</option>
            {staff.data.map((p) => <option key={p.id} value={p.id}>{p.full_name ?? p.email}</option>)}
          </Select>
          <Select value={prio} onChange={(e) => setPrio(e.target.value)} className="h-9 w-36 py-1.5 text-[13px]" aria-label="Prioridade">
            <option value="">Prioridade</option>
            {Object.entries(priority).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
          </Select>
          <label className="flex h-9 items-center gap-2 rounded-full border border-offwhite/12 px-3 text-[12px] text-offwhite/60">
            <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} className="accent-[#B7F34A]" />Concluídos
          </label>
        </div>
      </div>

      {(projects.data ?? []).length === 0 ? (
        <div className="surface"><EmptyState icon={<FolderKanban className="h-5 w-5" />} title="Nenhum projeto ainda" description="Crie um projeto e, se quiser, gere as tarefas a partir de um modelo."
          action={<Button onClick={() => newProject()} icon={<Plus className="h-4 w-4" />}>Criar projeto</Button>} /></div>
      ) : view === 'kanban' ? <Kanban projects={list} showDone={showDone} />
        : view === 'lista' ? <ProjectList projects={list} />
        : view === 'calendario' ? <ProjectCalendar projects={list} />
        : <Timeline projects={list} />}
    </div>
  )
}

function OwnerAvatar({ id }: { id: string | null }) {
  const staff = useStaff()
  const p = staff.data.find((x) => x.id === id)
  return p ? <Avatar name={p.full_name ?? p.email} size={24} /> : null
}

function ProjectCard({ p, onDragStart }: { p: ProjectWithClient; onDragStart?: (e: React.DragEvent) => void }) {
  const navigate = useNavigate()
  const due = dueLabel(p.due_date, p.stage === 'concluido')
  return (
    <article draggable={!!onDragStart} onDragStart={onDragStart} onClick={() => navigate(`/projetos/${p.id}`)}
      className="group relative cursor-pointer overflow-hidden rounded-2xl border border-offwhite/8 bg-ink-800 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-offwhite/20 active:cursor-grabbing">
      <span aria-hidden className="absolute left-0 top-3 h-6 w-[3px] rounded-r" style={{ background: p.client?.color ?? '#3A3A38' }} />
      <p className="kicker mb-1 truncate text-[10px]">{clientName(p.client)}</p>
      <h4 className="text-[14px] font-semibold leading-snug">{p.name}</h4>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        <Badge tone={priority[p.priority].tone}>{priority[p.priority].label}</Badge>
        {p.service && <Badge tone="muted">{p.service}</Badge>}
      </div>
      <div className="mt-3 flex items-center gap-2">
        <Progress value={p.progress} className="flex-1" />
        <span className="text-[11px] text-offwhite/50">{p.progress}%</span>
      </div>
      <div className="mt-3 flex items-center justify-between">
        {due ? <span className={cn('text-[11px]', due.tone === 'coral' ? 'text-coral' : due.tone === 'roxo' ? 'text-[#a59cff]' : 'text-offwhite/45')}>{due.text}</span> : <span />}
        <OwnerAvatar id={p.owner_id} />
      </div>
    </article>
  )
}

function Kanban({ projects, showDone }: { projects: ProjectWithClient[]; showDone: boolean }) {
  const qc = useQueryClient()
  const toast = useToast()
  const { newProject } = useCreate()
  const [over, setOver] = useState<ProjectStage | null>(null)
  const stages = projectStages.filter((s) => showDone || s.key !== 'concluido')

  async function move(id: string, stage: ProjectStage) {
    const p = projects.find((x) => x.id === id)
    if (!p || p.stage === stage) return
    const key = ['projects', 'all']
    const prev = qc.getQueryData<ProjectWithClient[]>(key)
    qc.setQueryData<ProjectWithClient[]>(key, (xs) => xs?.map((x) => (x.id === id ? { ...x, stage } : x)))
    const { error } = await supabase.from('projects').update({ stage, position: Date.now() / 1e6 }).eq('id', id)
    if (error) { qc.setQueryData(key, prev); toast.error(error) } else toast.success(`“${p.name}” → ${stageLabel[stage]}`)
    qc.invalidateQueries({ queryKey: ['projects'] })
    qc.invalidateQueries({ queryKey: ['activity'] })
  }

  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex gap-3">
        {stages.map((s) => {
          const items = projects.filter((p) => p.stage === s.key)
          return (
            <section key={s.key}
              onDragOver={(e) => { e.preventDefault(); setOver(s.key) }} onDragLeave={() => setOver((o) => (o === s.key ? null : o))}
              onDrop={(e) => { e.preventDefault(); setOver(null); move(e.dataTransfer.getData('text/plain'), s.key) }}
              className={cn('flex w-[272px] shrink-0 flex-col rounded-2xl border p-2 transition-colors',
                over === s.key ? 'border-lime/60 bg-lime/[0.04]' : 'border-offwhite/6 bg-ink-950/60')}>
              <header className="flex items-center justify-between px-2 pb-2 pt-1.5">
                <h3 className="flex items-center gap-2 text-[13px] font-semibold">
                  <span className={cn('h-2 w-2 rounded-full', s.key === 'concluido' || s.key === 'publicado' ? 'bg-lime' : s.key === 'aprovacao_cliente' ? 'bg-roxo' : 'bg-offwhite/30')} />
                  {s.label}<span className="font-normal text-offwhite/40">{items.length}</span>
                </h3>
                <button onClick={() => newProject({ stage: s.key })} className="rounded-full p-1 text-offwhite/35 hover:bg-offwhite/8 hover:text-offwhite" aria-label={`Novo projeto em ${s.label}`}><Plus className="h-3.5 w-3.5" /></button>
              </header>
              <div className="flex min-h-[120px] flex-col gap-2">
                {items.map((p) => <ProjectCard key={p.id} p={p} onDragStart={(e) => { e.dataTransfer.setData('text/plain', p.id); e.dataTransfer.effectAllowed = 'move' }} />)}
                {items.length === 0 && <p className="px-2 py-6 text-center text-[12px] text-offwhite/25">Solte um projeto aqui</p>}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}

function ProjectList({ projects }: { projects: ProjectWithClient[] }) {
  const navigate = useNavigate()
  const [sort, setSort] = useState<'due' | 'priority' | 'progress'>('due')
  const sorted = [...projects].sort((a, b) =>
    sort === 'priority' ? priority[b.priority].weight - priority[a.priority].weight
      : sort === 'progress' ? a.progress - b.progress
      : (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999'))
  const th = (k: typeof sort, label: string) => (
    <th className="py-3 font-medium"><button onClick={() => setSort(k)} className={cn('uppercase', sort === k && 'text-lime')}>{label}</button></th>
  )
  return (
    <div className="surface overflow-x-auto animate-fade-up">
      <table className="w-full min-w-[860px] text-[13px]">
        <thead><tr className="border-b hairline text-left text-[11px] uppercase tracking-[0.1em] text-offwhite/40">
          <th className="py-3 pl-5 font-medium">Projeto</th><th className="py-3 font-medium">Etapa</th>{th('priority', 'Prioridade')}{th('progress', 'Progresso')}
          <th className="py-3 font-medium">Orçamento</th><th className="py-3 font-medium">Responsável</th>{th('due', 'Prazo')}
        </tr></thead>
        <tbody>
          {sorted.map((p) => {
            const due = dueLabel(p.due_date, p.stage === 'concluido')
            return (
              <tr key={p.id} onClick={() => navigate(`/projetos/${p.id}`)} className="cursor-pointer border-b hairline last:border-0 hover:bg-offwhite/[0.03]">
                <td className="py-3 pl-5"><p className="font-semibold">{p.name}</p><p className="text-[11px] text-offwhite/45">{clientName(p.client)}</p></td>
                <td><Badge tone={p.stage === 'concluido' ? 'lime' : 'neutral'}>{stageLabel[p.stage]}</Badge></td>
                <td><Badge tone={priority[p.priority].tone}>{priority[p.priority].label}</Badge></td>
                <td className="w-36 pr-4"><Progress value={p.progress} /><span className="text-[11px] text-offwhite/45">{p.progress}%</span></td>
                <td className="font-display text-offwhite/75">{p.budget != null ? money(p.budget) : '—'}</td>
                <td><OwnerAvatar id={p.owner_id} /></td>
                <td className="pr-5">{due ? <span className={due.tone === 'coral' ? 'text-coral' : 'text-offwhite/60'}>{due.text}</span> : '—'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function ProjectCalendar({ projects }: { projects: ProjectWithClient[] }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const navigate = useNavigate()
  const days = eachDayOfInterval({ start: startOfWeek(month), end: endOfWeek(endOfMonth(month)) })
  const today = todayISO()
  const byDay = new Map<string, ProjectWithClient[]>()
  for (const p of projects) if (p.due_date) byDay.set(p.due_date, [...(byDay.get(p.due_date) ?? []), p])
  return (
    <div className="surface p-4 animate-fade-up">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl font-semibold capitalize tracking-[-0.03em]">{format(month, 'MMMM yyyy', { locale: ptBR })}</h3>
        <div className="flex gap-1">
          <Button size="sm" variant="secondary" onClick={() => setMonth((m) => addMonths(m, -1))}>Anterior</Button>
          <Button size="sm" variant="secondary" onClick={() => setMonth(startOfMonth(new Date()))}>Hoje</Button>
          <Button size="sm" variant="secondary" onClick={() => setMonth((m) => addMonths(m, 1))}>Próximo</Button>
        </div>
      </div>
      <p className="mb-2 text-[12px] text-offwhite/45">Projetos exibidos na data de prazo de conclusão.</p>
      <div className="grid grid-cols-7 overflow-hidden rounded-xl border hairline">
        {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((d) => <div key={d} className="border-b hairline bg-ink-950 px-2 py-2 text-[11px] font-semibold text-offwhite/45">{d}</div>)}
        {days.map((d) => {
          const k = format(d, 'yyyy-MM-dd')
          return (
            <div key={k} className={cn('min-h-[96px] border-b border-r hairline p-1.5', !isSameMonth(d, month) && 'bg-ink-950/50 text-offwhite/25')}>
              <span className={cn('inline-grid h-6 w-6 place-items-center rounded-full text-[12px]', k === today && 'bg-lime font-bold text-carvao')}>{format(d, 'd')}</span>
              <div className="mt-1 flex flex-col gap-1">
                {(byDay.get(k) ?? []).map((p) => (
                  <button key={p.id} onClick={() => navigate(`/projetos/${p.id}`)} className="truncate rounded-md px-1.5 py-1 text-left text-[11px] font-medium text-carvao hover:brightness-110"
                    style={{ background: p.client?.color ?? '#F5F2EB' }} title={`${p.name} · ${clientName(p.client)}`}>{p.name}</button>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function Timeline({ projects }: { projects: ProjectWithClient[] }) {
  const navigate = useNavigate()
  const dated = projects.filter((p) => p.start_date || p.due_date)
  if (dated.length === 0) return <div className="surface"><EmptyState title="Nenhum projeto com datas" description="Defina início e prazo para ver a timeline." /></div>
  const starts = dated.map((p) => toDate(p.start_date ?? p.due_date!))
  const ends = dated.map((p) => toDate(p.due_date ?? p.start_date!))
  const from = startOfWeek(minDate([...starts, new Date()]))
  const to = endOfWeek(maxDate([...ends, addDays(new Date(), 14)]))
  const total = differenceInCalendarDays(to, from) + 1
  const pct = (d: Date) => (differenceInCalendarDays(d, from) / total) * 100
  const months = eachDayOfInterval({ start: from, end: to }).filter((d) => d.getDate() === 1 || +d === +from)
  const todayPct = pct(new Date())

  return (
    <div className="surface overflow-x-auto p-4 animate-fade-up">
      <div className="min-w-[860px]">
        <div className="relative ml-[240px] h-7 border-b hairline">
          {months.map((m) => <span key={+m} className="absolute top-1 text-[11px] font-semibold capitalize text-offwhite/45" style={{ left: `${pct(m)}%` }}>{format(m, 'MMM yy', { locale: ptBR })}</span>)}
        </div>
        <div className="relative">
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[240px] right-0">
            <div className="absolute inset-y-0 w-px bg-lime/70" style={{ left: `${todayPct}%` }} />
          </div>
          {dated.map((p) => {
            const s = toDate(p.start_date ?? p.due_date!)
            const e = toDate(p.due_date ?? p.start_date!)
            const late = p.due_date && p.due_date < todayISO() && p.stage !== 'concluido'
            return (
              <div key={p.id} className="flex h-12 items-center border-b hairline last:border-0">
                <button onClick={() => navigate(`/projetos/${p.id}`)} className="w-[240px] shrink-0 truncate pr-3 text-left">
                  <span className="block truncate text-[13px] font-medium hover:text-lime">{p.name}</span>
                  <span className="block truncate text-[11px] text-offwhite/40">{clientName(p.client)} · {stageLabel[p.stage]}</span>
                </button>
                <div className="relative h-full flex-1">
                  <button onClick={() => navigate(`/projetos/${p.id}`)} title={`${shortDate(p.start_date)} → ${shortDate(p.due_date)}`}
                    className={cn('absolute top-1/2 h-6 -translate-y-1/2 overflow-hidden rounded-full border', late ? 'border-coral/60' : 'border-transparent')}
                    style={{ left: `${pct(s)}%`, width: `${Math.max(1.2, pct(addDays(e, 1)) - pct(s))}%`, background: 'rgba(245,242,235,.08)' }}>
                    <span className="block h-full rounded-full" style={{ width: `${p.progress}%`, background: p.client?.color ?? '#B7F34A', opacity: 0.85 }} />
                    <span className="absolute inset-0 flex items-center px-2.5 text-[11px] font-semibold text-offwhite mix-blend-difference">{p.progress}%</span>
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
