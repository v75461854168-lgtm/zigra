import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Clock, Plus, Trash2, X } from 'lucide-react'
import { Badge, Button, ConfirmDialog, Drawer, Field, Input, Select, Spinner, Tabs, Textarea, Progress } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useRemove, useSave, useStaff, useTask, useTasks } from '@/hooks/data'
import { priority, taskStatuses } from '@/lib/labels'
import { clientName, dueLabel } from '@/lib/format'
import type { Task } from '@/lib/types'
import { Comments } from '@/components/shared/Comments'
import { Attachments } from '@/components/shared/Attachments'
import { ActivityFeed } from '@/components/shared/ActivityFeed'
import { cn } from '@/lib/cn'
import { useAuth } from '@/features/auth/AuthProvider'

export function TaskDrawer({ taskId, onClose }: { taskId: string | null; onClose: () => void }) {
  const q = useTask(taskId)
  const t = q.data
  const subtasks = useTasks({ parentId: taskId ?? undefined })
  const staff = useStaff()
  const save = useSave<Partial<Task>>('tasks')
  const remove = useRemove('tasks')
  const toast = useToast()
  const { isManager, profile } = useAuth()
  const [tab, setTab] = useState<'comentarios' | 'anexos' | 'historico'>('comentarios')
  const [confirm, setConfirm] = useState(false)
  const [draft, setDraft] = useState({ title: '', description: '', spent: '', estimate: '' })
  const [newSub, setNewSub] = useState('')

  useEffect(() => {
    if (t) setDraft({ title: t.title, description: t.description ?? '', spent: String(t.spent_hours ?? 0), estimate: t.estimate_hours?.toString() ?? '' })
  }, [t?.id, t?.updated_at]) // eslint-disable-line react-hooks/exhaustive-deps

  function patch(p: Partial<Task>) {
    if (!t) return
    save.mutate({ id: t.id, ...p }, { onError: toast.error })
  }
  const num = (s: string) => (s.trim() === '' ? null : Number(s.replace(',', '.')))

  async function addSub() {
    if (!newSub.trim() || !t) return
    try {
      await save.mutateAsync({ title: newSub.trim(), parent_task_id: t.id, assignee_id: t.assignee_id, priority: 'media', status: 'a_fazer' })
      setNewSub('')
    } catch (e) { toast.error(e) }
  }

  const canDelete = isManager || t?.created_by === profile?.id
  const due = t ? dueLabel(t.due_date, t.status === 'concluida') : null
  const subs = subtasks.data ?? []
  const subsDone = subs.filter((s) => s.status === 'concluida').length

  return (
    <Drawer open={!!taskId} onClose={onClose} label="Detalhes da tarefa">
      {!t ? <div className="grid flex-1 place-items-center"><Spinner /></div> : <>
        <header className="flex items-start gap-3 border-b hairline px-6 py-4">
          <button onClick={() => patch({ status: t.status === 'concluida' ? 'a_fazer' : 'concluida' })}
            aria-label={t.status === 'concluida' ? 'Reabrir tarefa' : 'Concluir tarefa'}
            className={cn('mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors',
              t.status === 'concluida' ? 'border-lime bg-lime text-carvao' : 'border-offwhite/30 hover:border-lime')}>
            {t.status === 'concluida' && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
          </button>
          <div className="min-w-0 flex-1">
            <p className="kicker mb-1 truncate">
              {t.client ? <Link to={`/clientes/${t.client.id}`} className="hover:text-lime">{clientName(t.client)}</Link> : 'Interno'}
              {t.project && <> · <Link to={`/projetos/${t.project.id}`} className="hover:text-lime">{t.project.name}</Link></>}
            </p>
            <input value={draft.title} onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
              onBlur={() => draft.title.trim() && draft.title !== t.title && patch({ title: draft.title.trim() })}
              className={cn('w-full bg-transparent font-display text-xl font-semibold tracking-[-0.03em] outline-none', t.status === 'concluida' && 'text-offwhite/50 line-through')} />
          </div>
          {canDelete && <Button variant="ghost" size="icon" onClick={() => setConfirm(true)} aria-label="Excluir tarefa"><Trash2 className="h-4 w-4" /></Button>}
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fechar"><X className="h-4 w-4" /></Button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Field label="Status">
              <Select value={t.status} onChange={(e) => patch({ status: e.target.value as Task['status'] })}>
                {taskStatuses.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </Select>
            </Field>
            <Field label="Prioridade">
              <Select value={t.priority} onChange={(e) => patch({ priority: e.target.value as Task['priority'] })}>
                {Object.entries(priority).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
              </Select>
            </Field>
            <Field label="Responsável">
              <Select value={t.assignee_id ?? ''} onChange={(e) => patch({ assignee_id: e.target.value || null })}>
                <option value="">Sem responsável</option>
                {staff.data.map((p) => <option key={p.id} value={p.id}>{p.full_name ?? p.email}</option>)}
              </Select>
            </Field>
            <Field label="Prazo">
              <Input type="date" value={t.due_date ?? ''} onChange={(e) => patch({ due_date: e.target.value || null })} />
            </Field>
            <Field label="Estimativa (h)">
              <Input value={draft.estimate} inputMode="decimal" onChange={(e) => setDraft((d) => ({ ...d, estimate: e.target.value }))}
                onBlur={() => { const n = num(draft.estimate); if (n !== t.estimate_hours && (n == null || n >= 0)) patch({ estimate_hours: n }) }} />
            </Field>
            <Field label="Horas realizadas">
              <Input value={draft.spent} inputMode="decimal" onChange={(e) => setDraft((d) => ({ ...d, spent: e.target.value }))}
                onBlur={() => { const n = num(draft.spent) ?? 0; if (n !== Number(t.spent_hours) && n >= 0) patch({ spent_hours: n }) }} />
            </Field>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[12px]">
            {due && <Badge tone={due.tone}>{due.text}</Badge>}
            {t.estimate_hours != null && (
              <span className={cn('inline-flex items-center gap-1', Number(t.spent_hours) > Number(t.estimate_hours) ? 'text-coral' : 'text-offwhite/50')}>
                <Clock className="h-3.5 w-3.5" /> {Number(t.spent_hours).toLocaleString('pt-BR')}h de {Number(t.estimate_hours).toLocaleString('pt-BR')}h
              </span>
            )}
          </div>

          <Field label="Descrição" className="mt-5">
            <Textarea value={draft.description} onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
              onBlur={() => draft.description !== (t.description ?? '') && patch({ description: draft.description || null })}
              placeholder="Contexto, links e critérios de pronto…" />
          </Field>

          {!t.parent_task_id && (
            <section className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-[13px] font-semibold">Subtarefas <span className="text-offwhite/40">{subsDone}/{subs.length}</span></h3>
              </div>
              {subs.length > 0 && <Progress value={(subsDone / subs.length) * 100} className="mb-3" />}
              <ul className="flex flex-col gap-1">
                {subs.map((s) => (
                  <li key={s.id} className="group flex items-center gap-2.5 rounded-lg px-1 py-1.5 hover:bg-offwhite/4">
                    <button onClick={() => save.mutate({ id: s.id, status: s.status === 'concluida' ? 'a_fazer' : 'concluida' }, { onError: toast.error })}
                      aria-label="Alternar subtarefa"
                      className={cn('grid h-4.5 w-4.5 place-items-center rounded-full border transition-colors',
                        s.status === 'concluida' ? 'border-lime bg-lime text-carvao' : 'border-offwhite/30 hover:border-lime')}>
                      {s.status === 'concluida' && <Check className="h-3 w-3" strokeWidth={3} />}
                    </button>
                    <span className={cn('flex-1 text-[13px]', s.status === 'concluida' && 'text-offwhite/40 line-through')}>{s.title}</span>
                    <button onClick={() => remove.mutate(s.id, { onError: toast.error })} aria-label="Excluir subtarefa"
                      className="text-offwhite/30 opacity-0 hover:text-coral group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
                  </li>
                ))}
              </ul>
              <div className="mt-1 flex gap-2">
                <Input value={newSub} onChange={(e) => setNewSub(e.target.value)} placeholder="Adicionar subtarefa…"
                  onKeyDown={(e) => e.key === 'Enter' && addSub()} className="h-9 py-1.5" />
                <Button size="icon" variant="secondary" onClick={addSub} aria-label="Adicionar subtarefa"><Plus className="h-4 w-4" /></Button>
              </div>
            </section>
          )}

          <section className="mt-7">
            <Tabs value={tab} onChange={setTab} tabs={[
              { value: 'comentarios', label: 'Comentários' },
              { value: 'anexos', label: 'Anexos' },
              { value: 'historico', label: 'Alterações' },
            ]} />
            <div className="pt-4">
              {tab === 'comentarios' && <Comments entityType="task" entityId={t.id} clientId={t.client_id} />}
              {tab === 'anexos' && <Attachments clientId={t.client_id} projectId={t.project_id} taskId={t.id} />}
              {tab === 'historico' && <ActivityFeed entityId={t.id} />}
            </div>
          </section>
        </div>

        <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} danger confirmLabel="Excluir tarefa"
          title="Excluir tarefa?" loading={remove.isPending}
          description={<>“{t.title}” e suas subtarefas serão excluídas. Esta ação não pode ser desfeita.</>}
          onConfirm={() => remove.mutate(t.id, { onSuccess: () => { setConfirm(false); onClose(); toast.success('Tarefa excluída.') }, onError: toast.error })} />
      </>}
    </Drawer>
  )
}
