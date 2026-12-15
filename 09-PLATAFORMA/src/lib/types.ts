// Tipos das tabelas (espelham supabase/migrations). Mantidos à mão para legibilidade.
export type UserRole = 'admin' | 'manager' | 'member' | 'client' | 'pending'
export type ClientStatus = 'prospect' | 'onboarding' | 'ativo' | 'pausado' | 'encerrado'
export type Priority = 'baixa' | 'media' | 'alta' | 'urgente'
export type ProjectStage =
  | 'backlog' | 'planejado' | 'em_producao' | 'revisao_interna'
  | 'aprovacao_cliente' | 'aprovado' | 'publicado' | 'concluido'
export type TaskStatus = 'a_fazer' | 'em_andamento' | 'revisao' | 'bloqueada' | 'concluida'
export type ContentFormat = 'feed' | 'carrossel' | 'stories' | 'reels' | 'video' | 'blog' | 'email'
export type SocialNetwork = 'instagram' | 'facebook' | 'tiktok' | 'linkedin' | 'youtube' | 'pinterest' | 'site' | 'email' | 'outro'
export type ApprovalStatus = 'rascunho' | 'em_revisao_interna' | 'aguardando_cliente' | 'alteracao_solicitada' | 'aprovado' | 'reprovado'
export type PublicationStatus = 'nao_programado' | 'pronto' | 'programado' | 'publicado' | 'erro'
export type FinanceType = 'receita' | 'despesa'
export type FinanceStatus = 'previsto' | 'pago' | 'atrasado' | 'cancelado'
export type AssetCategory = 'logotipo' | 'identidade_visual' | 'fotografia' | 'video' | 'criativo' | 'template' | 'mockup' | 'documento' | 'referencia'

export interface Profile {
  id: string
  email: string
  full_name: string | null
  job_title: string | null
  specialty: string | null
  role: UserRole
  status: 'ativo' | 'inativo'
  client_id: string | null
  weekly_capacity_hours: number
  avatar_url: string | null
  created_at: string
}

export interface Client {
  id: string
  company_name: string
  trade_name: string | null
  cnpj: string | null
  segment: string | null
  contact_name: string | null
  email: string | null
  phone: string | null
  whatsapp: string | null
  address: string | null
  city: string | null
  state: string | null
  socials: Record<string, string>
  website: string | null
  start_date: string | null
  status: ClientStatus
  plan: string | null
  services: string[]
  monthly_fee: number | null
  billing_day: number | null
  contract_start: string | null
  contract_end: string | null
  account_manager_id: string | null
  commercial_notes: string | null
  color: string | null
  is_demo: boolean
  created_at: string
  updated_at: string
}

export interface ClientStrategy {
  client_id: string
  positioning: string | null
  audience: string | null
  tone_of_voice: string | null
  editorial_pillars: string[]
  goals: string | null
  competitors: string | null
  notes: string | null
  updated_at: string
}

export interface Service {
  id: string
  name: string
  kind: 'recorrente' | 'projeto' | 'entrada'
  price_min: number | null
  price_max: number | null
  description: string | null
  active: boolean
}

export interface Contract {
  id: string
  client_id: string
  service_id: string | null
  title: string
  monthly_value: number | null
  total_value: number | null
  start_date: string
  end_date: string | null
  status: 'rascunho' | 'ativo' | 'encerrado' | 'cancelado'
  notes: string | null
}

export interface Project {
  id: string
  client_id: string
  name: string
  description: string | null
  objective: string | null
  service: string | null
  owner_id: string | null
  start_date: string | null
  due_date: string | null
  priority: Priority
  budget: number | null
  stage: ProjectStage
  progress: number
  position: number
  is_demo: boolean
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  client_id: string | null
  project_id: string | null
  parent_task_id: string | null
  title: string
  description: string | null
  assignee_id: string | null
  due_date: string | null
  priority: Priority
  status: TaskStatus
  estimate_hours: number | null
  spent_hours: number
  position: number
  completed_at: string | null
  is_demo: boolean
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Content {
  id: string
  client_id: string
  project_id: string | null
  network: SocialNetwork
  scheduled_at: string | null
  format: ContentFormat
  theme: string
  pillar: string | null
  caption: string | null
  hashtags: string | null
  file_id: string | null
  owner_id: string | null
  approval_status: ApprovalStatus
  approved_version: number | null
  publication_status: PublicationStatus
  version: number
  is_demo: boolean
  created_at: string
}

export interface Approval {
  id: string
  client_id: string
  content_id: string | null
  piece_id: string | null
  version: number
  decision: 'aprovado' | 'alteracao_solicitada' | 'reprovado' | 'comentario'
  comment: string | null
  decided_by: string
  decided_at: string
}

export interface FinanceEntry {
  id: string
  type: FinanceType
  category: string
  description: string
  amount: number
  client_id: string | null
  project_id: string | null
  contract_id: string | null
  competence_date: string
  due_date: string
  paid_at: string | null
  status: FinanceStatus
  is_demo: boolean
}

export interface FileRow {
  id: string
  client_id: string | null
  project_id: string | null
  task_id: string | null
  category: AssetCategory
  name: string
  storage_path: string
  mime_type: string | null
  size_bytes: number | null
  tags: string[]
  version: number
  visible_to_client: boolean
  uploaded_by: string | null
  created_at: string
}

export interface CommentRow {
  id: string
  client_id: string | null
  entity_type: 'project' | 'task' | 'content' | 'piece' | 'campaign' | 'file'
  entity_id: string
  body: string
  internal: boolean
  author_id: string
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  kind: string
  title: string
  body: string | null
  link: string | null
  read_at: string | null
  created_at: string
}

export interface ActivityRow {
  id: number
  actor_id: string | null
  client_id: string | null
  entity_type: string
  entity_id: string | null
  entity_label: string | null
  action: string
  details: Record<string, unknown>
  created_at: string
}

export interface Automation {
  key: string
  name: string
  description: string | null
  enabled: boolean
  external: boolean
}

export interface AutomationRun {
  id: string
  automation_key: string
  status: 'sucesso' | 'falha' | 'ignorada'
  client_id: string | null
  entity_type: string | null
  entity_id: string | null
  message: string | null
  created_at: string
}

export interface ProjectTemplate {
  id: string
  name: string
  description: string | null
  tasks: { title: string; offset_days?: number; estimate_hours?: number }[]
}

export interface Invitation {
  id: string
  email: string
  role: UserRole
  client_id: string | null
  job_title: string | null
  accepted_at: string | null
  created_at: string
}
