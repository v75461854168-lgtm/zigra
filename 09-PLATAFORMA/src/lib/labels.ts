import type {
  ApprovalStatus, ClientStatus, ContentFormat, FinanceStatus, Priority, ProjectStage,
  PublicationStatus, SocialNetwork, TaskStatus, UserRole,
} from './types'

/** Tons de marca usados por badges: lime (positivo), roxo (estratégia/tecnologia), coral (alerta). */
export type Tone = 'lime' | 'roxo' | 'coral' | 'neutral' | 'muted' | 'inverse'

export const clientStatus: Record<ClientStatus, { label: string; tone: Tone }> = {
  prospect: { label: 'Prospect', tone: 'muted' },
  onboarding: { label: 'Onboarding', tone: 'roxo' },
  ativo: { label: 'Ativo', tone: 'lime' },
  pausado: { label: 'Pausado', tone: 'coral' },
  encerrado: { label: 'Encerrado', tone: 'neutral' },
}

export const priority: Record<Priority, { label: string; tone: Tone; weight: number }> = {
  baixa: { label: 'Baixa', tone: 'muted', weight: 0 },
  media: { label: 'Média', tone: 'neutral', weight: 1 },
  alta: { label: 'Alta', tone: 'roxo', weight: 2 },
  urgente: { label: 'Urgente', tone: 'coral', weight: 3 },
}

export const projectStages: { key: ProjectStage; label: string }[] = [
  { key: 'backlog', label: 'Backlog' },
  { key: 'planejado', label: 'Planejado' },
  { key: 'em_producao', label: 'Em produção' },
  { key: 'revisao_interna', label: 'Revisão interna' },
  { key: 'aprovacao_cliente', label: 'Aprovação do cliente' },
  { key: 'aprovado', label: 'Aprovado' },
  { key: 'publicado', label: 'Publicado' },
  { key: 'concluido', label: 'Concluído' },
]
export const stageLabel = Object.fromEntries(projectStages.map((s) => [s.key, s.label])) as Record<ProjectStage, string>
export const activeStages: ProjectStage[] = ['planejado', 'em_producao', 'revisao_interna', 'aprovacao_cliente', 'aprovado']

export const taskStatuses: { key: TaskStatus; label: string; tone: Tone }[] = [
  { key: 'a_fazer', label: 'A fazer', tone: 'muted' },
  { key: 'em_andamento', label: 'Em andamento', tone: 'roxo' },
  { key: 'revisao', label: 'Revisão', tone: 'neutral' },
  { key: 'bloqueada', label: 'Bloqueada', tone: 'coral' },
  { key: 'concluida', label: 'Concluída', tone: 'lime' },
]
export const taskStatusLabel = Object.fromEntries(taskStatuses.map((s) => [s.key, s.label])) as Record<TaskStatus, string>
export const taskStatusTone = Object.fromEntries(taskStatuses.map((s) => [s.key, s.tone])) as Record<TaskStatus, Tone>

export const approvalStatus: Record<ApprovalStatus, { label: string; tone: Tone }> = {
  rascunho: { label: 'Rascunho', tone: 'muted' },
  em_revisao_interna: { label: 'Revisão interna', tone: 'neutral' },
  aguardando_cliente: { label: 'Aguardando cliente', tone: 'roxo' },
  alteracao_solicitada: { label: 'Alteração solicitada', tone: 'coral' },
  aprovado: { label: 'Aprovado', tone: 'lime' },
  reprovado: { label: 'Reprovado', tone: 'coral' },
}

export const publicationStatus: Record<PublicationStatus, { label: string; tone: Tone }> = {
  nao_programado: { label: 'Não programado', tone: 'muted' },
  pronto: { label: 'Pronto', tone: 'neutral' },
  programado: { label: 'Programado', tone: 'roxo' },
  publicado: { label: 'Publicado', tone: 'lime' },
  erro: { label: 'Erro', tone: 'coral' },
}

export const contentFormat: Record<ContentFormat, string> = {
  feed: 'Feed', carrossel: 'Carrossel', stories: 'Stories', reels: 'Reels', video: 'Vídeo', blog: 'Blog', email: 'E-mail marketing',
}

export const network: Record<SocialNetwork, string> = {
  instagram: 'Instagram', facebook: 'Facebook', tiktok: 'TikTok', linkedin: 'LinkedIn', youtube: 'YouTube',
  pinterest: 'Pinterest', site: 'Site', email: 'E-mail', outro: 'Outro',
}

export const financeStatus: Record<FinanceStatus, { label: string; tone: Tone }> = {
  previsto: { label: 'Previsto', tone: 'neutral' },
  pago: { label: 'Pago', tone: 'lime' },
  atrasado: { label: 'Atrasado', tone: 'coral' },
  cancelado: { label: 'Cancelado', tone: 'muted' },
}

export const roleLabel: Record<UserRole, string> = {
  admin: 'Administrador', manager: 'Gestor', member: 'Equipe', client: 'Cliente', pending: 'Aguardando acesso',
}
