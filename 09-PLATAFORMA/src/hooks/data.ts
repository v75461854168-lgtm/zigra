import { useMutation, useQuery, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { supabase, unwrap } from '@/lib/supabase'
import type {
  ActivityRow, Automation, AutomationRun, Client, ClientStrategy, CommentRow, Content, Contract,
  FileRow, FinanceEntry, Invitation, Notification, Profile, Project, ProjectTemplate, Service, Task,
} from '@/lib/types'

export type ClientLite = Pick<Client, 'id' | 'company_name' | 'trade_name' | 'color' | 'status'>
export type ProjectWithClient = Project & { client: ClientLite | null }
export type TaskWithRefs = Task & { project: Pick<Project, 'id' | 'name'> | null; client: ClientLite | null }

const CLIENT_LITE = 'client:clients(id, company_name, trade_name, color, status)'

/* ------------------------------------------------------------------ Equipe */
export function useTeam() {
  return useQuery({
    queryKey: ['team'],
    queryFn: async () => unwrap(await supabase.from('profiles').select('*').order('full_name')) as Profile[],
    select: (all) => all,
    staleTime: 60_000,
  })
}
/** Somente pessoas da agência ativas (para seletores de responsável). */
export function useStaff() {
  const q = useTeam()
  return { ...q, data: (q.data ?? []).filter((p) => ['admin', 'manager', 'member'].includes(p.role) && p.status === 'ativo') }
}
export function useInvitations() {
  return useQuery({
    queryKey: ['invitations'],
    queryFn: async () => unwrap(await supabase.from('invitations').select('*').order('created_at', { ascending: false })) as Invitation[],
  })
}

/* ---------------------------------------------------------------- Clientes */
export function useClients() {
  return useQuery({
    queryKey: ['clients'],
    queryFn: async () => unwrap(await supabase.from('clients').select('*').order('company_name')) as Client[],
  })
}
export function useClient(id?: string) {
  return useQuery({
    queryKey: ['clients', id],
    enabled: !!id,
    queryFn: async () => unwrap(await supabase.from('clients').select('*').eq('id', id!).single()) as Client,
  })
}
export function useStrategy(clientId?: string) {
  return useQuery({
    queryKey: ['strategy', clientId],
    enabled: !!clientId,
    queryFn: async () => unwrap(await supabase.from('client_strategies').select('*').eq('client_id', clientId!).maybeSingle()) as ClientStrategy | null,
  })
}
export function useContracts(clientId?: string) {
  return useQuery({
    queryKey: ['contracts', clientId ?? 'all'],
    queryFn: async () => {
      let q = supabase.from('contracts').select('*').order('start_date', { ascending: false })
      if (clientId) q = q.eq('client_id', clientId)
      return unwrap(await q) as Contract[]
    },
  })
}
export function useServices() {
  return useQuery({
    queryKey: ['services'],
    queryFn: async () => unwrap(await supabase.from('services').select('*').order('kind').order('price_min')) as Service[],
    staleTime: 5 * 60_000,
  })
}

/* ---------------------------------------------------------------- Projetos */
export function useProjects(clientId?: string) {
  return useQuery({
    queryKey: ['projects', clientId ?? 'all'],
    queryFn: async () => {
      let q = supabase.from('projects').select(`*, ${CLIENT_LITE}`).order('position').order('created_at', { ascending: false })
      if (clientId) q = q.eq('client_id', clientId)
      return unwrap(await q) as ProjectWithClient[]
    },
  })
}
export function useProject(id?: string) {
  return useQuery({
    queryKey: ['projects', 'one', id],
    enabled: !!id,
    queryFn: async () => unwrap(await supabase.from('projects').select(`*, ${CLIENT_LITE}`).eq('id', id!).single()) as ProjectWithClient,
  })
}
export function useProjectMembers(projectId?: string) {
  return useQuery({
    queryKey: ['project_members', projectId],
    enabled: !!projectId,
    queryFn: async () => (unwrap(await supabase.from('project_members').select('profile_id').eq('project_id', projectId!)) as { profile_id: string }[]).map((r) => r.profile_id),
  })
}
export function useTemplates() {
  return useQuery({
    queryKey: ['templates'],
    queryFn: async () => unwrap(await supabase.from('project_templates').select('*').order('name')) as ProjectTemplate[],
    staleTime: 5 * 60_000,
  })
}

/* ----------------------------------------------------------------- Tarefas */
export type TaskFilter = { projectId?: string; clientId?: string; assigneeId?: string; parentId?: string | null }
export function useTasks(f: TaskFilter = {}) {
  return useQuery({
    queryKey: ['tasks', f],
    queryFn: async () => {
      let q = supabase.from('tasks').select(`*, project:projects(id, name), ${CLIENT_LITE}`)
        .order('position').order('due_date', { ascending: true, nullsFirst: false })
      if (f.projectId) q = q.eq('project_id', f.projectId)
      if (f.clientId) q = q.eq('client_id', f.clientId)
      if (f.assigneeId) q = q.eq('assignee_id', f.assigneeId)
      if (f.parentId === null) q = q.is('parent_task_id', null)
      else if (f.parentId) q = q.eq('parent_task_id', f.parentId)
      return unwrap(await q) as TaskWithRefs[]
    },
  })
}
export function useTask(id?: string | null) {
  return useQuery({
    queryKey: ['tasks', 'one', id],
    enabled: !!id,
    queryFn: async () => unwrap(await supabase.from('tasks').select(`*, project:projects(id, name), ${CLIENT_LITE}`).eq('id', id!).single()) as TaskWithRefs,
  })
}

/* -------------------------------------------------------------- Conteúdos */
export function useContents(clientId?: string) {
  return useQuery({
    queryKey: ['contents', clientId ?? 'all'],
    queryFn: async () => {
      let q = supabase.from('contents').select('*').order('scheduled_at', { ascending: true, nullsFirst: false })
      if (clientId) q = q.eq('client_id', clientId)
      return unwrap(await q) as Content[]
    },
  })
}

/* -------------------------------------------------------------- Financeiro */
export function useFinance(enabled = true, clientId?: string) {
  return useQuery({
    queryKey: ['finance', clientId ?? 'all'],
    enabled,
    queryFn: async () => {
      let q = supabase.from('finance_entries').select('*').order('competence_date', { ascending: false })
      if (clientId) q = q.eq('client_id', clientId)
      return unwrap(await q) as FinanceEntry[]
    },
  })
}

/* ------------------------------------------------------- Arquivos / comentários */
export function useFiles(f: { clientId?: string; projectId?: string; taskId?: string }) {
  return useQuery({
    queryKey: ['files', f],
    queryFn: async () => {
      let q = supabase.from('files').select('*').order('created_at', { ascending: false })
      if (f.clientId) q = q.eq('client_id', f.clientId)
      if (f.projectId) q = q.eq('project_id', f.projectId)
      if (f.taskId) q = q.eq('task_id', f.taskId)
      return unwrap(await q) as FileRow[]
    },
  })
}
export function useComments(entityType: CommentRow['entity_type'], entityId?: string) {
  return useQuery({
    queryKey: ['comments', entityType, entityId],
    enabled: !!entityId,
    queryFn: async () => unwrap(await supabase.from('comments').select('*').eq('entity_type', entityType).eq('entity_id', entityId!).order('created_at')) as CommentRow[],
  })
}

/* ------------------------------------------------------- Histórico / avisos */
export function useActivity(opts: { clientId?: string; entityId?: string; limit?: number } = {}) {
  return useQuery({
    queryKey: ['activity', opts],
    queryFn: async () => {
      let q = supabase.from('activity_log').select('*').order('created_at', { ascending: false }).limit(opts.limit ?? 30)
      if (opts.clientId) q = q.eq('client_id', opts.clientId)
      if (opts.entityId) q = q.eq('entity_id', opts.entityId)
      return unwrap(await q) as ActivityRow[]
    },
  })
}
export function useNotifications(userId?: string) {
  return useQuery({
    queryKey: ['notifications', userId],
    enabled: !!userId,
    queryFn: async () => unwrap(await supabase.from('notifications').select('*').eq('user_id', userId!).order('created_at', { ascending: false }).limit(40)) as Notification[],
  })
}
export function useAutomations() {
  return useQuery({
    queryKey: ['automations'],
    queryFn: async () => unwrap(await supabase.from('automations').select('*').order('name')) as Automation[],
  })
}
export function useAutomationRuns() {
  return useQuery({
    queryKey: ['automation_runs'],
    queryFn: async () => unwrap(await supabase.from('automation_runs').select('*').order('created_at', { ascending: false }).limit(50)) as AutomationRun[],
  })
}

/* ------------------------------------------------------- Mutações genéricas */
type Table =
  | 'clients' | 'client_strategies' | 'contracts' | 'projects' | 'project_members' | 'tasks' | 'comments'
  | 'files' | 'notifications' | 'automations' | 'invitations' | 'profiles' | 'contents' | 'finance_entries'

const invalidates: Record<Table, string[]> = {
  clients: ['clients', 'projects', 'activity', 'automation_runs'],
  client_strategies: ['strategy'],
  contracts: ['contracts', 'activity'],
  projects: ['projects', 'activity', 'tasks', 'automation_runs'],
  project_members: ['project_members'],
  tasks: ['tasks', 'projects', 'activity', 'automation_runs', 'notifications'],
  comments: ['comments'],
  files: ['files'],
  notifications: ['notifications'],
  automations: ['automations'],
  invitations: ['invitations'],
  profiles: ['team', 'me'],
  contents: ['contents', 'activity'],
  finance_entries: ['finance'],
}

export function useInvalidate() {
  const qc = useQueryClient()
  return (keys: string[]) => Promise.all(keys.map((k) => qc.invalidateQueries({ queryKey: [k] as QueryKey })))
}

/** Insere (sem id) ou atualiza (com id) uma linha e invalida as consultas relacionadas. */
export function useSave<T extends { id?: string }>(table: Table) {
  const inv = useInvalidate()
  return useMutation({
    mutationFn: async (row: T & Record<string, unknown>) => {
      const { id, ...rest } = row as Record<string, unknown>
      if (id) return unwrap(await supabase.from(table).update(rest as never).eq('id', id as string).select().single())
      return unwrap(await supabase.from(table).insert(rest as never).select().single())
    },
    onSuccess: () => inv(invalidates[table]),
  })
}

export function useRemove(table: Table) {
  const inv = useInvalidate()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error, count } = await supabase.from(table).delete({ count: 'exact' }).eq('id', id)
      if (error) throw error
      if (count === 0) throw new Error('Você não tem permissão para excluir este registro.')
    },
    onSuccess: () => inv(invalidates[table]),
  })
}
