-- ============================================================================
-- ZIGRA Studio — Agency Management Platform
-- Migration 001: schema relacional completo (todas as fases)
-- ============================================================================
-- Convenções
--   * Toda tabela operacional tem client_id quando o dado pertence a um cliente,
--     para que as políticas RLS isolem um cliente do outro.
--   * is_demo = true marca dados demonstrativos, que podem ser apagados em lote.
--   * Nomes de colunas em inglês; rótulos e enums de negócio em português.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('admin', 'manager', 'member', 'client', 'pending');
create type public.user_status as enum ('ativo', 'inativo');
create type public.client_status as enum ('prospect', 'onboarding', 'ativo', 'pausado', 'encerrado');
create type public.priority_level as enum ('baixa', 'media', 'alta', 'urgente');
create type public.project_stage as enum (
  'backlog', 'planejado', 'em_producao', 'revisao_interna',
  'aprovacao_cliente', 'aprovado', 'publicado', 'concluido'
);
create type public.task_status as enum ('a_fazer', 'em_andamento', 'revisao', 'bloqueada', 'concluida');
create type public.content_format as enum ('feed', 'carrossel', 'stories', 'reels', 'video', 'blog', 'email');
create type public.social_network as enum ('instagram', 'facebook', 'tiktok', 'linkedin', 'youtube', 'pinterest', 'site', 'email', 'outro');
create type public.approval_status as enum ('rascunho', 'em_revisao_interna', 'aguardando_cliente', 'alteracao_solicitada', 'aprovado', 'reprovado');
create type public.approval_decision as enum ('aprovado', 'alteracao_solicitada', 'reprovado', 'comentario');
create type public.publication_status as enum ('nao_programado', 'pronto', 'programado', 'publicado', 'erro');
create type public.production_category as enum (
  'identidade_visual', 'social_media', 'design', 'video', 'campanha',
  'trafego_pago', 'site', 'ecommerce', 'institucional'
);
create type public.campaign_status as enum ('rascunho', 'aguardando_aprovacao', 'ativa', 'pausada', 'encerrada');
create type public.finance_type as enum ('receita', 'despesa');
create type public.finance_status as enum ('previsto', 'pago', 'atrasado', 'cancelado');
create type public.asset_category as enum (
  'logotipo', 'identidade_visual', 'fotografia', 'video', 'criativo',
  'template', 'mockup', 'documento', 'referencia'
);
create type public.automation_run_status as enum ('sucesso', 'falha', 'ignorada');

-- ---------------------------------------------------------------------------
-- Utilitário: updated_at automático
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- ---------------------------------------------------------------------------
-- Clientes (criada antes de profiles porque usuários-cliente apontam para ela)
-- ---------------------------------------------------------------------------
create table public.clients (
  id uuid primary key default gen_random_uuid(),
  company_name text not null check (length(trim(company_name)) > 0),
  trade_name text,
  cnpj text,
  segment text,
  contact_name text,
  email text,
  phone text,
  whatsapp text,
  address text,
  city text,
  state text,
  socials jsonb not null default '{}'::jsonb,   -- {"instagram": "@x", "tiktok": "@y", ...}
  website text,
  start_date date,
  status public.client_status not null default 'onboarding',
  -- comercial
  plan text,
  services text[] not null default '{}',
  monthly_fee numeric(12,2) check (monthly_fee is null or monthly_fee >= 0),
  billing_day smallint check (billing_day between 1 and 31),
  contract_start date,
  contract_end date,
  account_manager_id uuid,
  commercial_notes text,
  color text,                                   -- cor de identificação no calendário
  is_demo boolean not null default false,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint clients_contract_dates check (contract_end is null or contract_start is null or contract_end >= contract_start)
);
create index clients_status_idx on public.clients (status);
create trigger clients_touch before update on public.clients for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Usuários (perfil ligado a auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  job_title text,
  specialty text,
  role public.user_role not null default 'pending',
  status public.user_status not null default 'ativo',
  client_id uuid references public.clients (id) on delete set null,  -- somente para role = client
  weekly_capacity_hours numeric(5,1) not null default 40,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_client_role check (role <> 'client' or client_id is not null)
);
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();

alter table public.clients
  add constraint clients_account_manager_fk foreign key (account_manager_id) references public.profiles (id) on delete set null,
  add constraint clients_created_by_fk foreign key (created_by) references public.profiles (id) on delete set null;

-- Convites: o admin registra e-mail + papel; o papel é aplicado quando a pessoa cria a conta.
create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role public.user_role not null check (role <> 'pending'),
  client_id uuid references public.clients (id) on delete cascade,
  job_title text,
  invited_by uuid references public.profiles (id) on delete set null,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  constraint invitations_client_role check (role <> 'client' or client_id is not null)
);
create unique index invitations_email_open_idx on public.invitations (lower(email)) where accepted_at is null;

-- Estratégia do cliente (1:1)
create table public.client_strategies (
  client_id uuid primary key references public.clients (id) on delete cascade,
  positioning text,
  audience text,
  tone_of_voice text,
  editorial_pillars text[] not null default '{}',
  goals text,
  competitors text,
  notes text,
  updated_at timestamptz not null default now()
);
create trigger client_strategies_touch before update on public.client_strategies for each row execute function public.touch_updated_at();

-- Catálogo de serviços da agência
create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  kind text not null check (kind in ('recorrente', 'projeto', 'entrada')),
  price_min numeric(12,2),
  price_max numeric(12,2),
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Contratos
create table public.contracts (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  service_id uuid references public.services (id) on delete set null,
  title text not null,
  monthly_value numeric(12,2),
  total_value numeric(12,2),
  start_date date not null,
  end_date date,
  status text not null default 'ativo' check (status in ('rascunho', 'ativo', 'encerrado', 'cancelado')),
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index contracts_client_idx on public.contracts (client_id);
create trigger contracts_touch before update on public.contracts for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Projetos
-- ---------------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  description text,
  objective text,
  service text,
  owner_id uuid references public.profiles (id) on delete set null,
  start_date date,
  due_date date,
  priority public.priority_level not null default 'media',
  budget numeric(12,2) check (budget is null or budget >= 0),
  stage public.project_stage not null default 'backlog',
  progress smallint not null default 0 check (progress between 0 and 100),
  position double precision not null default 0,
  is_demo boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_dates check (due_date is null or start_date is null or due_date >= start_date)
);
create index projects_client_idx on public.projects (client_id);
create index projects_stage_idx on public.projects (stage);
create trigger projects_touch before update on public.projects for each row execute function public.touch_updated_at();

create table public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  primary key (project_id, profile_id)
);

-- Modelos de projeto (geram tarefas)
create table public.project_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  tasks jsonb not null default '[]'::jsonb,   -- [{"title": "...", "offset_days": 3, "estimate_hours": 2}]
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Tarefas
-- ---------------------------------------------------------------------------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete cascade,
  project_id uuid references public.projects (id) on delete cascade,
  parent_task_id uuid references public.tasks (id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  description text,
  assignee_id uuid references public.profiles (id) on delete set null,
  due_date date,
  priority public.priority_level not null default 'media',
  status public.task_status not null default 'a_fazer',
  estimate_hours numeric(6,1) check (estimate_hours is null or estimate_hours >= 0),
  spent_hours numeric(6,1) not null default 0 check (spent_hours >= 0),
  position double precision not null default 0,
  completed_at timestamptz,
  is_demo boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index tasks_project_idx on public.tasks (project_id);
create index tasks_client_idx on public.tasks (client_id);
create index tasks_assignee_idx on public.tasks (assignee_id);
create index tasks_status_due_idx on public.tasks (status, due_date);
create trigger tasks_touch before update on public.tasks for each row execute function public.touch_updated_at();

create table public.task_collaborators (
  task_id uuid not null references public.tasks (id) on delete cascade,
  profile_id uuid not null references public.profiles (id) on delete cascade,
  primary key (task_id, profile_id)
);

-- ---------------------------------------------------------------------------
-- Biblioteca / Arquivos (Supabase Storage, bucket "assets")
-- ---------------------------------------------------------------------------
create table public.files (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete cascade,  -- null = arquivo interno da agência
  project_id uuid references public.projects (id) on delete set null,
  task_id uuid references public.tasks (id) on delete set null,
  category public.asset_category not null default 'documento',
  name text not null,
  storage_path text not null unique,
  mime_type text,
  size_bytes bigint,
  tags text[] not null default '{}',
  version int not null default 1,
  previous_version_id uuid references public.files (id) on delete set null,
  visible_to_client boolean not null default true,
  uploaded_by uuid references public.profiles (id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);
create index files_client_idx on public.files (client_id);
create index files_project_idx on public.files (project_id);

-- ---------------------------------------------------------------------------
-- Produção criativa (peças) e versões
-- ---------------------------------------------------------------------------
create table public.creative_pieces (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  category public.production_category not null default 'social_media',
  title text not null,
  briefing text,
  references_notes text,
  objective text,
  format text,
  owner_id uuid references public.profiles (id) on delete set null,
  due_date date,
  approval_status public.approval_status not null default 'rascunho',
  current_version int not null default 0,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index creative_pieces_client_idx on public.creative_pieces (client_id);
create trigger creative_pieces_touch before update on public.creative_pieces for each row execute function public.touch_updated_at();

create table public.piece_versions (
  id uuid primary key default gen_random_uuid(),
  piece_id uuid not null references public.creative_pieces (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  version int not null,
  file_id uuid references public.files (id) on delete set null,
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (piece_id, version)
);

-- ---------------------------------------------------------------------------
-- Calendário editorial (conteúdos)
-- ---------------------------------------------------------------------------
create table public.contents (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  project_id uuid references public.projects (id) on delete set null,
  piece_id uuid references public.creative_pieces (id) on delete set null,
  network public.social_network not null default 'instagram',
  scheduled_at timestamptz,
  format public.content_format not null default 'feed',
  theme text not null,
  pillar text,
  caption text,
  hashtags text,
  file_id uuid references public.files (id) on delete set null,
  owner_id uuid references public.profiles (id) on delete set null,
  approval_status public.approval_status not null default 'rascunho',
  approved_version int,
  publication_status public.publication_status not null default 'nao_programado',
  version int not null default 1,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index contents_client_idx on public.contents (client_id);
create index contents_scheduled_idx on public.contents (scheduled_at);
create trigger contents_touch before update on public.contents for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Aprovações (registro imutável de decisões humanas)
-- ---------------------------------------------------------------------------
create table public.approvals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  content_id uuid references public.contents (id) on delete cascade,
  piece_id uuid references public.creative_pieces (id) on delete cascade,
  version int not null,
  decision public.approval_decision not null,
  comment text,
  decided_by uuid not null references public.profiles (id) on delete restrict,
  decided_at timestamptz not null default now(),
  constraint approvals_target check ((content_id is not null)::int + (piece_id is not null)::int = 1)
);
create index approvals_client_idx on public.approvals (client_id);

-- ---------------------------------------------------------------------------
-- Publicações
-- ---------------------------------------------------------------------------
create table public.integrations (
  id uuid primary key default gen_random_uuid(),
  network public.social_network not null,
  client_id uuid references public.clients (id) on delete cascade,
  status text not null default 'nao_configurada' check (status in ('nao_configurada', 'conectada', 'erro', 'revogada')),
  -- credenciais NUNCA ficam aqui: ficam no Vault / secrets das Edge Functions.
  external_account_label text,
  auto_publish_authorized_by uuid references public.profiles (id) on delete set null,
  auto_publish_authorized_at timestamptz,
  created_at timestamptz not null default now(),
  unique (network, client_id)
);

create table public.publications (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  content_id uuid not null references public.contents (id) on delete cascade,
  network public.social_network not null,
  status public.publication_status not null default 'pronto',
  mode text not null default 'manual' check (mode in ('manual', 'automatica')),
  scheduled_at timestamptz,
  published_at timestamptz,
  external_url text,
  error_message text,
  approval_id uuid references public.approvals (id) on delete restrict,
  authorized_by uuid references public.profiles (id) on delete set null,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index publications_client_idx on public.publications (client_id);
create trigger publications_touch before update on public.publications for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Campanhas / tráfego pago
-- ---------------------------------------------------------------------------
create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  name text not null,
  platform text not null,
  objective text,
  audience text,
  creatives_notes text,
  planned_budget numeric(12,2) check (planned_budget is null or planned_budget >= 0),
  budget_approved_by uuid references public.profiles (id) on delete set null,
  budget_approved_at timestamptz,
  start_date date,
  end_date date,
  owner_id uuid references public.profiles (id) on delete set null,
  status public.campaign_status not null default 'rascunho',
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index campaigns_client_idx on public.campaigns (client_id);
create trigger campaigns_touch before update on public.campaigns for each row execute function public.touch_updated_at();

-- Métricas diárias da campanha (lançadas manualmente ou vindas de integração)
create table public.campaign_metrics (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  client_id uuid not null references public.clients (id) on delete cascade,
  metric_date date not null,
  impressions bigint not null default 0,
  reach bigint not null default 0,
  clicks bigint not null default 0,
  conversions bigint not null default 0,
  spend numeric(12,2) not null default 0,
  revenue numeric(12,2) not null default 0,
  source text not null default 'manual' check (source in ('manual', 'integracao')),
  is_demo boolean not null default false,
  unique (campaign_id, metric_date)
);

-- Métricas orgânicas por cliente / rede / período
create table public.performance_metrics (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete cascade,
  network public.social_network not null,
  period_start date not null,
  followers bigint,
  reach bigint,
  impressions bigint,
  engagement bigint,
  clicks bigint,
  leads bigint,
  conversions bigint,
  investment numeric(12,2),
  revenue numeric(12,2),
  source text not null default 'manual' check (source in ('manual', 'integracao')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  unique (client_id, network, period_start)
);

-- ---------------------------------------------------------------------------
-- Financeiro
-- ---------------------------------------------------------------------------
create table public.finance_entries (
  id uuid primary key default gen_random_uuid(),
  type public.finance_type not null,
  category text not null,      -- receita: mensalidade, projeto, servico_adicional | despesa: ferramentas, software, freelancer, fornecedor, operacional, midia_producao
  description text not null,
  amount numeric(12,2) not null check (amount > 0),
  client_id uuid references public.clients (id) on delete set null,
  project_id uuid references public.projects (id) on delete set null,
  contract_id uuid references public.contracts (id) on delete set null,
  competence_date date not null,   -- mês de competência
  due_date date not null,
  paid_at date,
  status public.finance_status not null default 'previsto',
  is_demo boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index finance_competence_idx on public.finance_entries (competence_date);
create index finance_client_idx on public.finance_entries (client_id);
create trigger finance_touch before update on public.finance_entries for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Comentários (polimórficos)
-- ---------------------------------------------------------------------------
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients (id) on delete cascade,
  entity_type text not null check (entity_type in ('project', 'task', 'content', 'piece', 'campaign', 'file')),
  entity_id uuid not null,
  body text not null check (length(trim(body)) > 0),
  internal boolean not null default true,     -- false = visível ao cliente
  author_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);
create index comments_entity_idx on public.comments (entity_type, entity_id);

-- ---------------------------------------------------------------------------
-- Notificações
-- ---------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  title text not null,
  body text,
  link text,
  dedupe_key text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, read_at);
create unique index notifications_dedupe_idx on public.notifications (user_id, dedupe_key) where dedupe_key is not null;

-- ---------------------------------------------------------------------------
-- Automações
-- ---------------------------------------------------------------------------
create table public.automations (
  key text primary key,
  name text not null,
  description text,
  enabled boolean not null default true,
  external boolean not null default false,   -- true = ação externa; exige autorização explícita
  updated_at timestamptz not null default now()
);

create table public.automation_runs (
  id uuid primary key default gen_random_uuid(),
  automation_key text not null references public.automations (key) on delete cascade,
  status public.automation_run_status not null,
  client_id uuid references public.clients (id) on delete cascade,
  entity_type text,
  entity_id uuid,
  message text,
  created_at timestamptz not null default now()
);
create index automation_runs_created_idx on public.automation_runs (created_at desc);

-- ---------------------------------------------------------------------------
-- Histórico de atividades
-- ---------------------------------------------------------------------------
create table public.activity_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  client_id uuid references public.clients (id) on delete cascade,
  entity_type text not null,
  entity_id uuid,
  entity_label text,
  action text not null,       -- criou, atualizou, moveu, concluiu, aprovou, excluiu...
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index activity_client_idx on public.activity_log (client_id, created_at desc);
create index activity_created_idx on public.activity_log (created_at desc);

-- ---------------------------------------------------------------------------
-- Conversas da ZIGRA AI (Fase 5) — histórico auditável
-- ---------------------------------------------------------------------------
create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  client_id uuid references public.clients (id) on delete cascade,
  title text,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
