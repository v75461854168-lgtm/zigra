import {
  LayoutDashboard, Users, FolderKanban, ListChecks, CalendarDays, Palette, BadgeCheck, Send,
  Megaphone, Library, LineChart, Wallet, UsersRound, Sparkles, Settings, type LucideIcon,
} from 'lucide-react'

export type NavItem = {
  to: string
  label: string
  icon: LucideIcon
  /** fase do roadmap em que o módulo entra; módulos ainda não liberados abrem a página de roadmap */
  phase: 1 | 2 | 3 | 4 | 5
  ready: boolean
  managerOnly?: boolean
  description: string
}

export const NAV: NavItem[] = [
  { to: '/', label: 'Overview', icon: LayoutDashboard, phase: 1, ready: true, description: 'Visão geral da agência.' },
  { to: '/clientes', label: 'Clientes', icon: Users, phase: 1, ready: true, description: 'CRM e espaço de cada cliente.' },
  { to: '/projetos', label: 'Projetos', icon: FolderKanban, phase: 2, ready: true, description: 'Kanban, lista, calendário e timeline.' },
  { to: '/tarefas', label: 'Tarefas', icon: ListChecks, phase: 2, ready: true, description: 'Fluxo de trabalho da equipe.' },
  { to: '/calendario', label: 'Calendário', icon: CalendarDays, phase: 2, ready: false, description: 'Calendário editorial por cliente, rede e formato.' },
  { to: '/producao', label: 'Produção', icon: Palette, phase: 2, ready: false, description: 'Peças criativas, briefings, versões e feedback.' },
  { to: '/aprovacoes', label: 'Aprovações', icon: BadgeCheck, phase: 2, ready: false, description: 'Fluxo de aprovação interno e do cliente.' },
  { to: '/publicacoes', label: 'Publicações', icon: Send, phase: 3, ready: false, description: 'Conteúdos prontos, programados, publicados e com erro.' },
  { to: '/campanhas', label: 'Campanhas', icon: Megaphone, phase: 3, ready: false, description: 'Tráfego pago, orçamento e indicadores.' },
  { to: '/biblioteca', label: 'Biblioteca', icon: Library, phase: 3, ready: false, description: 'Assets por cliente e projeto, com versões.' },
  { to: '/performance', label: 'Performance', icon: LineChart, phase: 4, ready: false, description: 'Relatórios individuais e consolidados em PDF.' },
  { to: '/financeiro', label: 'Financeiro', icon: Wallet, phase: 4, ready: false, managerOnly: true, description: 'Contas a pagar e receber, MRR e margem.' },
  { to: '/equipe', label: 'Equipe', icon: UsersRound, phase: 1, ready: true, description: 'Usuários, permissões e carga de trabalho.' },
  { to: '/zigra-ai', label: 'ZIGRA AI', icon: Sparkles, phase: 5, ready: false, description: 'Assistente com contexto da operação.' },
  { to: '/configuracoes', label: 'Configurações', icon: Settings, phase: 1, ready: true, description: 'Automações, catálogo e dados demonstrativos.' },
]
