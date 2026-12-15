import { useEffect, useMemo, useState } from 'react'
import { Button, Field, Input, Modal, Select, Textarea } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useClients, useProjects, useSave, useStaff } from '@/hooks/data'
import { priority, taskStatuses } from '@/lib/labels'
import type { Task, TaskStatus } from '@/lib/types'
import { taskSchema, validate } from '@/lib/validation'
import { clientName } from '@/lib/format'
import { useAuth } from '@/features/auth/AuthProvider'

export type TaskDefaults = { project_id?: string; client_id?: string; status?: TaskStatus; parent_task_id?: string; assignee_id?: string }

export function TaskForm({ open, onClose, defaults }: { open: boolean; onClose: () => void; defaults?: TaskDefaults }) {
  const { profile } = useAuth()
  const blank = useMemo(() => ({
    title: '', description: '', client_id: defaults?.client_id ?? '', project_id: defaults?.project_id ?? '',
    parent_task_id: defaults?.parent_task_id ?? '', assignee_id: defaults?.assignee_id ?? profile?.id ?? '',
    due_date: '', priority: 'media', status: defaults?.status ?? 'a_fazer', estimate_hours: '', spent_hours: '',
  }), [defaults, profile])
  const [v, setV] = useState<Record<string, string>>(blank)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const clients = useClients()
  const projects = useProjects()
  const staff = useStaff()
  const save = useSave<Partial<Task>>('tasks')
  const toast = useToast()

  useEffect(() => { if (open) { setV(blank); setErrors({}) } }, [open, blank])
  const set = (k: string) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }))

  const projectOptions = (projects.data ?? []).filter((p) => !v.client_id || p.client_id === v.client_id)

  async function submit(e: React.FormEvent, keepOpen = false) {
    e.preventDefault()
    const r = validate(taskSchema, v)
    if (r.errors) return setErrors(r.errors)
    try {
      await save.mutateAsync({ ...r.data, position: Date.now() / 1e6 } as Partial<Task>)
      toast.success('Tarefa criada.')
      if (keepOpen) { setV({ ...blank, client_id: v.client_id, project_id: v.project_id }); setErrors({}) } else onClose()
    } catch (err) { toast.error(err) }
  }

  return (
    <Modal open={open} onClose={onClose} kicker={defaults?.parent_task_id ? 'Nova subtarefa' : 'Nova tarefa'} title="Criar tarefa"
      footer={<>
        <Button variant="ghost" onClick={(e) => submit(e as unknown as React.FormEvent, true)} disabled={save.isPending}>Criar e adicionar outra</Button>
        <Button type="submit" form="task-form" loading={save.isPending}>Criar tarefa</Button>
      </>}>
      <form id="task-form" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Título" required error={errors.title} className="sm:col-span-2">
          <Input autoFocus value={v.title} onChange={set('title')} placeholder="O que precisa ser feito?" />
        </Field>
        {!defaults?.parent_task_id && <>
          <Field label="Cliente">
            <Select value={v.client_id} onChange={(e) => setV((s) => ({ ...s, client_id: e.target.value, project_id: '' }))}>
              <option value="">Interno (sem cliente)</option>
              {(clients.data ?? []).map((c) => <option key={c.id} value={c.id}>{clientName(c)}</option>)}
            </Select>
          </Field>
          <Field label="Projeto">
            <Select value={v.project_id} onChange={(e) => {
              const p = projects.data?.find((x) => x.id === e.target.value)
              setV((s) => ({ ...s, project_id: e.target.value, client_id: p?.client_id ?? s.client_id }))
            }}>
              <option value="">Sem projeto</option>
              {projectOptions.map((p) => <option key={p.id} value={p.id}>{p.name}{!v.client_id && p.client ? ` · ${clientName(p.client)}` : ''}</option>)}
            </Select>
          </Field>
        </>}
        <Field label="Responsável">
          <Select value={v.assignee_id} onChange={set('assignee_id')}>
            <option value="">Sem responsável</option>
            {staff.data.map((p) => <option key={p.id} value={p.id}>{p.full_name ?? p.email}</option>)}
          </Select>
        </Field>
        <Field label="Prazo"><Input type="date" value={v.due_date} onChange={set('due_date')} /></Field>
        <Field label="Prioridade">
          <Select value={v.priority} onChange={set('priority')}>
            {Object.entries(priority).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
          </Select>
        </Field>
        <Field label="Status">
          <Select value={v.status} onChange={set('status')}>
            {taskStatuses.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </Select>
        </Field>
        <Field label="Estimativa (horas)" error={errors.estimate_hours}>
          <Input value={v.estimate_hours} onChange={set('estimate_hours')} inputMode="decimal" placeholder="Ex.: 2,5" />
        </Field>
        <Field label="Descrição" className="sm:col-span-2">
          <Textarea value={v.description} onChange={set('description')} />
        </Field>
      </form>
    </Modal>
  )
}
