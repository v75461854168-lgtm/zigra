import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Field, Input, Modal, Select, Textarea } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useClients, useSave, useServices, useStaff, useTemplates, useInvalidate } from '@/hooks/data'
import { priority, projectStages } from '@/lib/labels'
import { supabase } from '@/lib/supabase'
import type { Project, ProjectStage } from '@/lib/types'
import { projectSchema, validate } from '@/lib/validation'
import { clientName } from '@/lib/format'
import { useAuth } from '@/features/auth/AuthProvider'
import { cn } from '@/lib/cn'

type S = Record<string, string>

function initial(p?: Partial<Project> | null): S {
  return {
    client_id: p?.client_id ?? '',
    name: p?.name ?? '',
    description: p?.description ?? '',
    objective: p?.objective ?? '',
    service: p?.service ?? '',
    owner_id: p?.owner_id ?? '',
    start_date: p?.start_date ?? '',
    due_date: p?.due_date ?? '',
    priority: p?.priority ?? 'media',
    budget: p?.budget?.toString() ?? '',
    stage: p?.stage ?? 'backlog',
  }
}

export function ProjectForm({ open, onClose, project, defaults }: {
  open: boolean; onClose: () => void; project?: Project | null; defaults?: { client_id?: string; stage?: ProjectStage }
}) {
  const [v, setV] = useState<S>(initial(project ?? defaults))
  const [team, setTeam] = useState<string[]>([])
  const [templateId, setTemplateId] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const clients = useClients()
  const staff = useStaff()
  const services = useServices()
  const templates = useTemplates()
  const save = useSave<Partial<Project>>('projects')
  const toast = useToast()
  const navigate = useNavigate()
  const invalidate = useInvalidate()
  const { profile } = useAuth()

  useEffect(() => {
    if (!open) return
    setV(initial(project ?? defaults)); setErrors({}); setTemplateId('')
    if (project) {
      supabase.from('project_members').select('profile_id').eq('project_id', project.id)
        .then(({ data }) => setTeam((data ?? []).map((r) => r.profile_id)))
    } else setTeam(profile ? [profile.id] : [])
  }, [open, project, defaults, profile])

  const set = (k: string) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const r = validate(projectSchema, v)
    if (r.errors) return setErrors(r.errors)
    try {
      const row = await save.mutateAsync({
        ...(project ? { id: project.id } : { created_by: profile?.id }), ...r.data,
      } as Partial<Project>) as unknown as Project
      // equipe envolvida
      await supabase.from('project_members').delete().eq('project_id', row.id)
      if (team.length) {
        const { error } = await supabase.from('project_members').insert(team.map((profile_id) => ({ project_id: row.id, profile_id })))
        if (error) throw error
      }
      if (!project && templateId) {
        const { data: n, error } = await supabase.rpc('create_tasks_from_template', { p_project: row.id, p_template: templateId })
        if (error) throw error
        toast.success(`Projeto criado com ${n} tarefas do modelo.`)
      } else {
        toast.success(project ? 'Projeto atualizado.' : 'Projeto criado.')
      }
      invalidate(['projects', 'tasks', 'project_members', 'automation_runs'])
      onClose()
      if (!project) navigate(`/projetos/${row.id}`)
    } catch (err) {
      toast.error(err)
    }
  }

  return (
    <Modal open={open} onClose={onClose} kicker={project ? 'Editar projeto' : 'Novo projeto'} title={project ? project.name : 'Criar projeto'} width="max-w-2xl"
      footer={<>
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button type="submit" form="project-form" loading={save.isPending}>{project ? 'Salvar' : 'Criar projeto'}</Button>
      </>}>
      <form id="project-form" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Nome do projeto" required error={errors.name} className="sm:col-span-2">
          <Input autoFocus value={v.name} onChange={set('name')} placeholder="Ex.: Campanha Coleção Verão" />
        </Field>
        <Field label="Cliente" required error={errors.client_id}>
          <Select value={v.client_id} onChange={set('client_id')} disabled={!!project}>
            <option value="">Selecione</option>
            {(clients.data ?? []).filter((c) => c.status !== 'encerrado' || c.id === v.client_id)
              .map((c) => <option key={c.id} value={c.id}>{clientName(c)}</option>)}
          </Select>
        </Field>
        <Field label="Serviço contratado">
          <Select value={v.service} onChange={set('service')}>
            <option value="">—</option>
            {(services.data ?? []).map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
          </Select>
        </Field>
        <Field label="Objetivo" className="sm:col-span-2">
          <Input value={v.objective} onChange={set('objective')} placeholder="O que este projeto precisa entregar?" />
        </Field>
        <Field label="Descrição" className="sm:col-span-2">
          <Textarea value={v.description} onChange={set('description')} />
        </Field>
        <Field label="Responsável">
          <Select value={v.owner_id} onChange={set('owner_id')}>
            <option value="">Sem responsável</option>
            {staff.data.map((p) => <option key={p.id} value={p.id}>{p.full_name ?? p.email}</option>)}
          </Select>
        </Field>
        <Field label="Prioridade">
          <Select value={v.priority} onChange={set('priority')}>
            {Object.entries(priority).map(([k, p]) => <option key={k} value={k}>{p.label}</option>)}
          </Select>
        </Field>
        <Field label="Início"><Input type="date" value={v.start_date} onChange={set('start_date')} /></Field>
        <Field label="Prazo de conclusão" error={errors.due_date}><Input type="date" value={v.due_date} onChange={set('due_date')} /></Field>
        <Field label="Orçamento (R$)" error={errors.budget}><Input value={v.budget} onChange={set('budget')} inputMode="decimal" /></Field>
        <Field label="Etapa">
          <Select value={v.stage} onChange={set('stage')}>
            {projectStages.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
          </Select>
        </Field>
        <Field label="Equipe envolvida" className="sm:col-span-2">
          <div className="flex flex-wrap gap-2">
            {staff.data.map((p) => {
              const on = team.includes(p.id)
              return (
                <button key={p.id} type="button" onClick={() => setTeam((t) => on ? t.filter((x) => x !== p.id) : [...t, p.id])}
                  className={cn('rounded-full border px-3 py-1.5 text-[12px] transition-colors',
                    on ? 'border-roxo bg-roxo/20 text-offwhite' : 'border-offwhite/12 text-offwhite/60 hover:border-offwhite/30')}>
                  {p.full_name ?? p.email}
                </button>
              )
            })}
          </div>
        </Field>
        {!project && (
          <Field label="Gerar tarefas a partir de modelo" hint="Opcional. As datas das tarefas partem da data de início." className="sm:col-span-2">
            <Select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
              <option value="">Não usar modelo</option>
              {(templates.data ?? []).map((t) => <option key={t.id} value={t.id}>{t.name} · {t.tasks.length} tarefas</option>)}
            </Select>
          </Field>
        )}
      </form>
    </Modal>
  )
}
