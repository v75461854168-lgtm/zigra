import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, ListPlus, Pencil, Plus, Trash2, Wand2 } from 'lucide-react'
import { Avatar, Badge, Button, Card, ConfirmDialog, EmptyState, InfoRow, Input, Modal, PageLoader, Progress, Select, Tabs } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { Comments } from '@/components/shared/Comments'
import { Attachments } from '@/components/shared/Attachments'
import { ActivityFeed } from '@/components/shared/ActivityFeed'
import { ProjectForm } from './ProjectForm'
import { useInvalidate, useProject, useProjectMembers, useRemove, useSave, useStaff, useTasks, useTemplates } from '@/hooks/data'
import { priority, projectStages, stageLabel, taskStatusLabel, taskStatusTone } from '@/lib/labels'
import { clientName, date, dueLabel, money } from '@/lib/format'
import { supabase } from '@/lib/supabase'
import type { Project, ProjectStage, Task } from '@/lib/types'
import { useAuth } from '@/features/auth/AuthProvider'
import { useCreate } from '@/features/create/CreateProvider'
import { cn } from '@/lib/cn'

export function ProjectDetail() {
  const { id } = useParams()
  const q = useProject(id)
  const tasks = useTasks({ projectId: id })
  const members = useProjectMembers(id)
  const staff = useStaff()
  const save = useSave<Partial<Project>>('projects')
  const remove = useRemove('projects')
  const { isManager } = useAuth()
  const { newTask, openTask } = useCreate()
  const toast = useToast()
  const navigate = useNavigate()
  const [tab, setTab] = useState<'tarefas' | 'comentarios' | 'arquivos' | 'historico'>('tarefas')
  const [edit, setEdit] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [tpl, setTpl] = useState(false)
  const [quick, setQuick] = useState('')
  const saveTask = useSave<Partial<Task>>('tasks')

  if (q.isLoading) return <PageLoader />
  if (!q.data) return <EmptyState title="Projeto não encontrado" action={<Link to="/projetos"><Button variant="secondary">Voltar</Button></Link>} />
  const p = q.data
  const all = tasks.data ?? []
  const top = all.filter((t) => !t.parent_task_id)
  const subCount = (tid: string) => all.filter((t) => t.parent_task_id === tid)
  const owner = staff.data.find((s) => s.id === p.owner_id)
  const team = staff.data.filter((s) => (members.data ?? []).includes(s.id))
  const est = top.reduce((s, t) => s + Number(t.estimate_hours ?? 0), 0)
  const spent = all.reduce((s, t) => s + Number(t.spent_hours ?? 0), 0)
  const stageIdx = projectStages.findIndex((s) => s.key === p.stage)
  const due = dueLabel(p.due_date, p.stage === 'concluido')

  function setStage(stage: ProjectStage) {
    save.mutate({ id: p.id, stage }, { onSuccess: () => toast.success(`Etapa: ${stageLabel[stage]}`), onError: toast.error })
  }
  async function quickAdd() {
    if (!quick.trim()) return
    try {
      await saveTask.mutateAsync({ title: quick.trim(), project_id: p.id, status: 'a_fazer', priority: 'media', position: Date.now() / 1e6 })
      setQuick('')
    } catch (e) { toast.error(e) }
  }

  return (
    <div>
      <Link to="/projetos" className="mb-4 inline-flex items-center gap-1.5 text-[12px] text-offwhite/50 hover:text-lime"><ArrowLeft className="h-3.5 w-3.5" />Projetos</Link>

      <section className="relative mb-5 overflow-hidden rounded-3xl border border-offwhite/10 bg-ink-850 p-6 animate-fade-up md:p-8">
        <div aria-hidden className="z-bar pointer-events-none absolute -right-14 top-12 h-4 w-72" style={{ background: p.client?.color ?? '#B7F34A' }} />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <Link to={`/clientes/${p.client_id}`} className="kicker hover:text-lime">{clientName(p.client)}</Link>
            <h1 className="mt-2 text-[30px] font-semibold leading-none tracking-[-0.045em] md:text-[40px]">{p.name}</h1>
            {p.objective && <p className="mt-3 max-w-2xl text-[14px] text-offwhite/60">{p.objective}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Badge tone={priority[p.priority].tone}>Prioridade {priority[p.priority].label.toLowerCase()}</Badge>
              {p.service && <Badge tone="roxo">{p.service}</Badge>}
              {due && <Badge tone={due.tone}>Prazo: {due.text}</Badge>}
              {p.is_demo && <Badge tone="muted">demo</Badge>}
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="secondary" onClick={() => setEdit(true)} icon={<Pencil className="h-3.5 w-3.5" />}>Editar</Button>
            {isManager && <Button variant="ghost" size="icon" onClick={() => setConfirm(true)} aria-label="Excluir projeto"><Trash2 className="h-4 w-4" /></Button>}
          </div>
        </div>

        {/* Fluxo de etapas */}
        <div className="relative mt-7 overflow-x-auto">
          <ol className="flex min-w-[720px] gap-1">
            {projectStages.map((s, i) => (
              <li key={s.key} className="flex-1">
                <button onClick={() => setStage(s.key)} className="group w-full text-left" aria-current={s.key === p.stage ? 'step' : undefined}>
                  <span className={cn('block h-1.5 rounded-full transition-colors', i <= stageIdx ? (s.key === p.stage ? 'bg-lime' : 'bg-lime/45') : 'bg-offwhite/10 group-hover:bg-offwhite/25')} />
                  <span className={cn('mt-2 block text-[11px]', s.key === p.stage ? 'font-semibold text-offwhite' : 'text-offwhite/40 group-hover:text-offwhite/70')}>{s.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <div>
          <Tabs value={tab} onChange={setTab} tabs={[
            { value: 'tarefas', label: 'Tarefas', count: top.length }, { value: 'comentarios', label: 'Comentários' },
            { value: 'arquivos', label: 'Arquivos' }, { value: 'historico', label: 'Alterações' },
          ]} />
          <div className="pt-4">
            {tab === 'tarefas' && (
              <div className="surface overflow-hidden">
                <div className="flex flex-wrap items-center gap-2 border-b hairline p-3">
                  <Input value={quick} onChange={(e) => setQuick(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && quickAdd()} placeholder="Adicionar tarefa rápida e pressionar Enter…" className="h-9 flex-1 py-1.5" />
                  <Button size="sm" variant="secondary" icon={<ListPlus className="h-3.5 w-3.5" />} onClick={() => newTask({ project_id: p.id, client_id: p.client_id })}>Detalhada</Button>
                  <Button size="sm" variant="ghost" icon={<Wand2 className="h-3.5 w-3.5" />} onClick={() => setTpl(true)}>Modelo</Button>
                </div>
                {top.length === 0 ? <EmptyState compact title="Nenhuma tarefa neste projeto" description="Adicione tarefas ou gere a partir de um modelo." /> : (
                  <ul>
                    {top.map((t) => {
                      const subs = subCount(t.id)
                      const tdue = dueLabel(t.due_date, t.status === 'concluida')
                      const assignee = staff.data.find((s) => s.id === t.assignee_id)
                      return (
                        <li key={t.id} className="flex items-center gap-3 border-b hairline px-4 py-2.5 last:border-0 hover:bg-offwhite/[0.03]">
                          <button onClick={() => saveTask.mutate({ id: t.id, status: t.status === 'concluida' ? 'a_fazer' : 'concluida' }, { onError: toast.error })}
                            aria-label="Concluir tarefa"
                            className={cn('grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 transition-colors', t.status === 'concluida' ? 'border-lime bg-lime text-carvao' : 'border-offwhite/25 hover:border-lime')}>
                            {t.status === 'concluida' && <Check className="h-3 w-3" strokeWidth={3} />}
                          </button>
                          <button onClick={() => openTask(t.id)} className="min-w-0 flex-1 text-left">
                            <span className={cn('block truncate text-[13px]', t.status === 'concluida' && 'text-offwhite/40 line-through')}>{t.title}</span>
                            {subs.length > 0 && <span className="text-[11px] text-offwhite/40">{subs.filter((s) => s.status === 'concluida').length}/{subs.length} subtarefas</span>}
                          </button>
                          <Badge tone={taskStatusTone[t.status]} className="hidden sm:inline-flex">{taskStatusLabel[t.status]}</Badge>
                          {tdue && <span className={cn('hidden w-20 text-right text-[11px] md:block', tdue.tone === 'coral' ? 'text-coral' : 'text-offwhite/45')}>{tdue.text}</span>}
                          {assignee ? <Avatar name={assignee.full_name ?? assignee.email} size={24} /> : <span className="w-6" />}
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )}
            {tab === 'comentarios' && <Card><Comments entityType="project" entityId={p.id} clientId={p.client_id} allowClientVisible /></Card>}
            {tab === 'arquivos' && <Card><Attachments clientId={p.client_id} projectId={p.id} /></Card>}
            {tab === 'historico' && <Card><ActivityFeed entityId={p.id} limit={50} /></Card>}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <Card title="Progresso" kicker="Calculado pelas tarefas concluídas">
            <div className="flex items-end justify-between">
              <span className="font-display text-[44px] font-semibold leading-none tracking-[-0.05em]">{p.progress}<span className="text-[22px] text-offwhite/40">%</span></span>
              <span className="text-[12px] text-offwhite/50">{top.filter((t) => t.status === 'concluida').length} de {top.length} tarefas</span>
            </div>
            <Progress value={p.progress} className="mt-3 h-2" />
            <div className="mt-4 grid grid-cols-2 gap-3 text-[12px]">
              <div className="rounded-xl bg-ink-950 p-3"><p className="text-offwhite/45">Horas estimadas</p><p className="font-display text-lg font-semibold">{est.toLocaleString('pt-BR')}h</p></div>
              <div className="rounded-xl bg-ink-950 p-3"><p className="text-offwhite/45">Horas realizadas</p><p className={cn('font-display text-lg font-semibold', est > 0 && spent > est && 'text-coral')}>{spent.toLocaleString('pt-BR')}h</p></div>
            </div>
          </Card>
          <Card title="Detalhes">
            <dl>
              <InfoRow label="Etapa">{stageLabel[p.stage]}</InfoRow>
              <InfoRow label="Responsável">{owner ? <span className="flex items-center gap-2"><Avatar name={owner.full_name} size={22} />{owner.full_name}</span> : null}</InfoRow>
              <InfoRow label="Equipe">{team.length ? <div className="flex -space-x-1.5">{team.map((m) => <Avatar key={m.id} name={m.full_name ?? m.email} size={26} />)}</div> : null}</InfoRow>
              <InfoRow label="Início">{p.start_date ? date(p.start_date) : null}</InfoRow>
              <InfoRow label="Prazo">{p.due_date ? date(p.due_date) : null}</InfoRow>
              {isManager && <InfoRow label="Orçamento">{p.budget != null ? money(p.budget) : null}</InfoRow>}
              <InfoRow label="Descrição">{p.description ? <span className="whitespace-pre-wrap text-offwhite/75">{p.description}</span> : null}</InfoRow>
            </dl>
          </Card>
        </div>
      </div>

      <ProjectForm open={edit} onClose={() => setEdit(false)} project={p} />
      <TemplateDialog open={tpl} onClose={() => setTpl(false)} projectId={p.id} />
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} danger confirmLabel="Excluir projeto" loading={remove.isPending}
        title="Excluir projeto?" description={<>“{p.name}”, suas tarefas e comentários serão excluídos. Esta ação não pode ser desfeita.</>}
        onConfirm={() => remove.mutate(p.id, { onSuccess: () => { toast.success('Projeto excluído.'); navigate('/projetos') }, onError: toast.error })} />
    </div>
  )
}

function TemplateDialog({ open, onClose, projectId }: { open: boolean; onClose: () => void; projectId: string }) {
  const templates = useTemplates()
  const [id, setId] = useState('')
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const invalidate = useInvalidate()
  const t = templates.data?.find((x) => x.id === id)
  async function run() {
    setBusy(true)
    const { data, error } = await supabase.rpc('create_tasks_from_template', { p_project: projectId, p_template: id })
    setBusy(false)
    if (error) return toast.error(error)
    toast.success(`${data} tarefas criadas.`)
    invalidate(['tasks', 'projects', 'automation_runs'])
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} kicker="Automação" title="Gerar tarefas a partir de modelo" width="max-w-lg"
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button onClick={run} disabled={!id} loading={busy} icon={<Plus className="h-4 w-4" />}>Gerar tarefas</Button></>}>
      <Select value={id} onChange={(e) => setId(e.target.value)}>
        <option value="">Escolha um modelo</option>
        {(templates.data ?? []).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
      </Select>
      {t && (
        <ol className="mt-4 flex flex-col gap-1 text-[13px]">
          {t.tasks.map((x, i) => <li key={i} className="flex justify-between border-b hairline py-1.5"><span>{x.title}</span><span className="text-offwhite/40">+{x.offset_days ?? 0}d · {x.estimate_hours ?? 0}h</span></li>)}
        </ol>
      )}
    </Modal>
  )
}
