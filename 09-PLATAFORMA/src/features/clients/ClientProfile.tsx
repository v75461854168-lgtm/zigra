import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft, AtSign, Globe, Mail, MessageCircle, Pencil, Phone, Plus, Trash2 } from 'lucide-react'
import {
  Avatar, Badge, Button, Card, ConfirmDialog, EmptyState, Field, InfoRow, Input, Kpi, PageLoader, Progress, Tabs, Textarea,
} from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { Attachments } from '@/components/shared/Attachments'
import { ActivityFeed } from '@/components/shared/ActivityFeed'
import { ClientForm } from './ClientForm'
import {
  useClient, useContents, useContracts, useFinance, useInvalidate, useProjects, useRemove, useStrategy, useTasks, useTeam,
} from '@/hooks/data'
import { supabase, unwrap } from '@/lib/supabase'
import {
  activeStages, approvalStatus, clientStatus, contentFormat, financeStatus, network, publicationStatus, stageLabel, taskStatusLabel, taskStatusTone,
} from '@/lib/labels'
import { clientName, date, dateTime, daysUntil, dueLabel, money, number, shortDate, todayISO } from '@/lib/format'
import { useAuth } from '@/features/auth/AuthProvider'
import { useCreate } from '@/features/create/CreateProvider'
import type { Approval, Client } from '@/lib/types'

type TabKey = 'visao' | 'estrategia' | 'projetos' | 'calendario' | 'producao' | 'aprovacoes' | 'publicacoes' | 'arquivos' | 'performance' | 'financeiro' | 'historico'

export function ClientProfile() {
  const { id } = useParams()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('aba') as TabKey) ?? 'visao'
  const setTab = (t: TabKey) => setParams((p) => { p.set('aba', t); return p }, { replace: true })
  const q = useClient(id)
  const { isManager } = useAuth()
  const [edit, setEdit] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const remove = useRemove('clients')
  const toast = useToast()
  const navigate = useNavigate()
  const team = useTeam()

  if (q.isLoading) return <PageLoader />
  if (!q.data) return <EmptyState title="Cliente não encontrado" action={<Link to="/clientes"><Button variant="secondary">Voltar</Button></Link>} />
  const c = q.data
  const manager = team.data?.find((p) => p.id === c.account_manager_id)

  const tabs: { value: TabKey; label: string }[] = [
    { value: 'visao', label: 'Visão geral' }, { value: 'estrategia', label: 'Estratégia' }, { value: 'projetos', label: 'Projetos' },
    { value: 'calendario', label: 'Calendário' }, { value: 'producao', label: 'Produção' }, { value: 'aprovacoes', label: 'Aprovações' },
    { value: 'publicacoes', label: 'Publicações' }, { value: 'arquivos', label: 'Arquivos' }, { value: 'performance', label: 'Performance' },
    ...(isManager ? [{ value: 'financeiro' as const, label: 'Financeiro' }] : []), { value: 'historico', label: 'Histórico' },
  ]

  return (
    <div>
      <Link to="/clientes" className="mb-4 inline-flex items-center gap-1.5 text-[12px] text-offwhite/50 hover:text-lime"><ArrowLeft className="h-3.5 w-3.5" />Clientes</Link>

      {/* Cabeçalho editorial do cliente */}
      <section className="relative mb-6 overflow-hidden rounded-3xl border border-offwhite/10 bg-ink-850 p-6 animate-fade-up md:p-8">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="z-bar absolute -right-12 top-10 h-5 w-72" style={{ background: c.color ?? '#B7F34A' }} />
          <div className="z-bar absolute -right-20 top-[4.6rem] h-1 w-56 bg-offwhite/15" />
        </div>
        <div className="relative flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Badge tone={clientStatus[c.status].tone} dot>{clientStatus[c.status].label}</Badge>
              {c.plan && <Badge tone="roxo">{c.plan}</Badge>}
              {c.is_demo && <Badge tone="muted">dados demonstrativos</Badge>}
            </div>
            <h1 className="text-[32px] font-semibold leading-none tracking-[-0.045em] md:text-[44px]">{clientName(c)}</h1>
            <p className="mt-2 text-[13px] text-offwhite/50">{[c.segment, c.company_name !== clientName(c) ? c.company_name : null, c.cnpj, [c.city, c.state].filter(Boolean).join('/')].filter(Boolean).join(' · ')}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {c.email && <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1.5 rounded-full border border-offwhite/12 px-3 py-1.5 text-[12px] text-offwhite/70 hover:border-lime hover:text-lime"><Mail className="h-3.5 w-3.5" />{c.email}</a>}
              {c.whatsapp && <a href={`https://wa.me/55${c.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-offwhite/12 px-3 py-1.5 text-[12px] text-offwhite/70 hover:border-lime hover:text-lime"><MessageCircle className="h-3.5 w-3.5" />WhatsApp</a>}
              {c.phone && <span className="inline-flex items-center gap-1.5 rounded-full border border-offwhite/12 px-3 py-1.5 text-[12px] text-offwhite/70"><Phone className="h-3.5 w-3.5" />{c.phone}</span>}
              {c.socials?.instagram && <a href={`https://instagram.com/${c.socials.instagram.replace('@', '')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-offwhite/12 px-3 py-1.5 text-[12px] text-offwhite/70 hover:border-lime hover:text-lime"><AtSign className="h-3.5 w-3.5" />{c.socials.instagram}</a>}
              {c.website && <a href={c.website.startsWith('http') ? c.website : `https://${c.website}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-offwhite/12 px-3 py-1.5 text-[12px] text-offwhite/70 hover:border-lime hover:text-lime"><Globe className="h-3.5 w-3.5" />Site</a>}
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {manager && <span className="mr-2 flex items-center gap-2 text-[12px] text-offwhite/55"><Avatar name={manager.full_name} size={26} />{manager.full_name}</span>}
            <Button variant="secondary" onClick={() => setEdit(true)} icon={<Pencil className="h-3.5 w-3.5" />}>Editar</Button>
            {isManager && <Button variant="ghost" size="icon" onClick={() => setConfirm(true)} aria-label="Excluir cliente"><Trash2 className="h-4 w-4" /></Button>}
          </div>
        </div>
      </section>

      <Tabs value={tab} onChange={setTab} tabs={tabs} />
      <div className="pt-5">
        {tab === 'visao' && <OverviewTab client={c} />}
        {tab === 'estrategia' && <StrategyTab clientId={c.id} />}
        {tab === 'projetos' && <ProjectsTab clientId={c.id} />}
        {tab === 'calendario' && <CalendarTab clientId={c.id} />}
        {tab === 'producao' && <ProductionTab clientId={c.id} />}
        {tab === 'aprovacoes' && <ApprovalsTab clientId={c.id} />}
        {tab === 'publicacoes' && <PublicationsTab clientId={c.id} />}
        {tab === 'arquivos' && <Card title="Arquivos do cliente" kicker="Supabase Storage · bucket privado"><Attachments clientId={c.id} /></Card>}
        {tab === 'performance' && <PerformanceTab clientId={c.id} />}
        {tab === 'financeiro' && isManager && <FinanceTab clientId={c.id} />}
        {tab === 'historico' && <Card title="Histórico de atividades"><ActivityFeed clientId={c.id} limit={60} /></Card>}
      </div>

      <ClientForm open={edit} onClose={() => setEdit(false)} client={c} />
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} danger confirmLabel="Excluir cliente" loading={remove.isPending}
        title={`Excluir ${clientName(c)}?`}
        description={<>Todos os projetos, tarefas, conteúdos, aprovações e arquivos deste cliente serão excluídos, e os acessos do portal serão desativados. <b className="text-coral">Esta ação não pode ser desfeita.</b> Para apenas encerrar a relação, edite o status para “Encerrado”.</>}
        onConfirm={() => remove.mutate(c.id, { onSuccess: () => { toast.success('Cliente excluído.'); navigate('/clientes') }, onError: toast.error })} />
    </div>
  )
}

/* ------------------------------------------------------------------ Abas */

function OverviewTab({ client: c }: { client: Client }) {
  const projects = useProjects(c.id)
  const tasks = useTasks({ clientId: c.id, parentId: null })
  const contracts = useContracts(c.id)
  const { isManager } = useAuth()
  const { openTask, newTask } = useCreate()
  const today = todayISO()
  const open = (tasks.data ?? []).filter((t) => t.status !== 'concluida')
  const late = open.filter((t) => t.due_date && t.due_date < today)
  const active = (projects.data ?? []).filter((p) => activeStages.includes(p.stage))
  const days = c.contract_end ? daysUntil(c.contract_end) : null

  return (
    <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Kpi label="Projetos ativos" value={active.length} tone="roxo" />
          <Kpi label="Tarefas abertas" value={open.length} />
          <Kpi label="Atrasadas" value={late.length} tone={late.length ? 'coral' : 'neutral'} />
          <Kpi label="Concluídas" value={(tasks.data ?? []).length - open.length} tone="lime" />
        </div>
        <Card title="Tarefas em aberto" action={<Button size="sm" variant="secondary" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => newTask({ client_id: c.id })}>Tarefa</Button>} padded={false}>
          {open.length === 0 ? <EmptyState compact title="Nenhuma tarefa em aberto" /> : (
            <ul>
              {open.slice(0, 8).map((t) => {
                const due = dueLabel(t.due_date)
                return (
                  <li key={t.id}>
                    <button onClick={() => openTask(t.id)} className="flex w-full items-center gap-3 border-b hairline px-5 py-3 text-left last:border-0 hover:bg-offwhite/[0.03]">
                      <Badge tone={taskStatusTone[t.status]}>{taskStatusLabel[t.status]}</Badge>
                      <span className="min-w-0 flex-1 truncate text-[13px]">{t.title}</span>
                      <span className="hidden text-[11px] text-offwhite/40 md:inline">{t.project?.name}</span>
                      {due && <Badge tone={due.tone}>{due.text}</Badge>}
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>
      <div className="flex flex-col gap-4">
        <Card title="Informações comerciais" kicker="Contrato">
          <dl>
            <InfoRow label="Plano">{c.plan}</InfoRow>
            {isManager && <InfoRow label="Valor mensal">{c.monthly_fee != null ? money(c.monthly_fee) : null}</InfoRow>}
            <InfoRow label="Vencimento">{c.billing_day ? `Todo dia ${c.billing_day}` : null}</InfoRow>
            <InfoRow label="Vigência">{c.contract_start || c.contract_end ? <>{date(c.contract_start)} → {date(c.contract_end)}
              {days != null && days <= 30 && <Badge tone="coral" className="ml-2">{days < 0 ? 'vencido' : `vence em ${days}d`}</Badge>}</> : null}</InfoRow>
            <InfoRow label="Serviços">{c.services.length ? <div className="flex flex-wrap gap-1">{c.services.map((s) => <Badge key={s}>{s}</Badge>)}</div> : null}</InfoRow>
            <InfoRow label="Cliente desde">{c.start_date ? date(c.start_date) : null}</InfoRow>
            <InfoRow label="Observações">{c.commercial_notes ? <span className="whitespace-pre-wrap text-offwhite/75">{c.commercial_notes}</span> : null}</InfoRow>
          </dl>
          {(contracts.data ?? []).length > 0 && (
            <div className="mt-4 border-t hairline pt-3">
              <p className="kicker mb-2">Contratos</p>
              {contracts.data!.map((k) => (
                <div key={k.id} className="flex items-center justify-between py-1 text-[13px]">
                  <span>{k.title}</span><span className="text-offwhite/50">{shortDate(k.start_date)} → {k.end_date ? shortDate(k.end_date) : 'indeterminado'}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
        <Card title="Contato">
          <dl>
            <InfoRow label="Responsável">{c.contact_name}</InfoRow>
            <InfoRow label="E-mail">{c.email}</InfoRow>
            <InfoRow label="Telefone">{c.phone}</InfoRow>
            <InfoRow label="WhatsApp">{c.whatsapp}</InfoRow>
            <InfoRow label="Endereço">{[c.address, c.city, c.state].filter(Boolean).join(', ') || null}</InfoRow>
            <InfoRow label="Redes">{Object.entries(c.socials ?? {}).map(([k, v]) => `${k}: ${v}`).join(' · ') || null}</InfoRow>
          </dl>
        </Card>
      </div>
    </div>
  )
}

function StrategyTab({ clientId }: { clientId: string }) {
  const q = useStrategy(clientId)
  const toast = useToast()
  const invalidate = useInvalidate()
  const [v, setV] = useState({ positioning: '', audience: '', tone_of_voice: '', pillars: '', goals: '', competitors: '', notes: '' })
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    const s = q.data
    setV({
      positioning: s?.positioning ?? '', audience: s?.audience ?? '', tone_of_voice: s?.tone_of_voice ?? '',
      pillars: (s?.editorial_pillars ?? []).join(', '), goals: s?.goals ?? '', competitors: s?.competitors ?? '', notes: s?.notes ?? '',
    })
  }, [q.data])
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }))

  async function save() {
    setSaving(true)
    const row = {
      client_id: clientId, positioning: v.positioning || null, audience: v.audience || null, tone_of_voice: v.tone_of_voice || null,
      editorial_pillars: v.pillars.split(',').map((x) => x.trim()).filter(Boolean), goals: v.goals || null,
      competitors: v.competitors || null, notes: v.notes || null,
    }
    const { error } = await supabase.from('client_strategies').upsert(row)
    setSaving(false)
    if (error) return toast.error(error)
    toast.success('Estratégia salva.')
    invalidate(['strategy'])
  }

  if (q.isLoading) return <PageLoader />
  const pillars = v.pillars.split(',').map((x) => x.trim()).filter(Boolean)
  return (
    <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
      <Card title="Plataforma estratégica" kicker="Estratégia" action={<Button size="sm" onClick={save} loading={saving}>Salvar</Button>}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Posicionamento" className="md:col-span-2"><Textarea value={v.positioning} onChange={set('positioning')} placeholder="Para quem, o quê, por que é diferente." /></Field>
          <Field label="Público"><Textarea value={v.audience} onChange={set('audience')} /></Field>
          <Field label="Tom de voz"><Textarea value={v.tone_of_voice} onChange={set('tone_of_voice')} /></Field>
          <Field label="Objetivos" className="md:col-span-2"><Textarea value={v.goals} onChange={set('goals')} /></Field>
          <Field label="Pilares editoriais" hint="Separe por vírgula." className="md:col-span-2"><Input value={v.pillars} onChange={set('pillars')} /></Field>
          <Field label="Concorrentes e referências"><Textarea value={v.competitors} onChange={set('competitors')} /></Field>
          <Field label="Notas"><Textarea value={v.notes} onChange={set('notes')} /></Field>
        </div>
      </Card>
      <div className="editorial relative overflow-hidden p-6">
        <div aria-hidden className="z-bar absolute -right-8 top-8 h-2.5 w-44 bg-roxo" />
        <p className="kicker !text-carvao/55">Pilares editoriais</p>
        {pillars.length === 0 ? <p className="mt-3 text-[13px] text-carvao/60">Defina os pilares para organizar o calendário editorial.</p> : (
          <ol className="mt-4 flex flex-col">
            {pillars.map((p, i) => (
              <li key={p} className="flex items-baseline gap-4 border-b border-carvao/10 py-3 last:border-0">
                <span className="font-display text-[13px] font-semibold text-carvao/35">{String(i + 1).padStart(2, '0')}</span>
                <span className="font-display text-[22px] font-semibold tracking-[-0.03em]">{p}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  )
}

function ProjectsTab({ clientId }: { clientId: string }) {
  const q = useProjects(clientId)
  const { newProject } = useCreate()
  const navigate = useNavigate()
  return (
    <Card title="Projetos" action={<Button size="sm" icon={<Plus className="h-3.5 w-3.5" />} onClick={() => newProject({ client_id: clientId })}>Novo projeto</Button>} padded={false}>
      {(q.data ?? []).length === 0 ? <EmptyState compact title="Nenhum projeto" /> : (
        <ul>
          {q.data!.map((p) => (
            <li key={p.id}>
              <button onClick={() => navigate(`/projetos/${p.id}`)} className="grid w-full grid-cols-[1fr_auto] items-center gap-4 border-b hairline px-5 py-3.5 text-left last:border-0 hover:bg-offwhite/[0.03] md:grid-cols-[1fr_140px_120px_90px]">
                <span className="min-w-0"><span className="block truncate text-[14px] font-medium">{p.name}</span><span className="text-[11px] text-offwhite/45">{p.service ?? '—'}</span></span>
                <Badge tone={p.stage === 'concluido' ? 'lime' : 'neutral'}>{stageLabel[p.stage]}</Badge>
                <span className="hidden md:block"><Progress value={p.progress} /><span className="text-[11px] text-offwhite/45">{p.progress}%</span></span>
                <span className="hidden text-right text-[12px] text-offwhite/55 md:block">{p.due_date ? shortDate(p.due_date) : '—'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function CalendarTab({ clientId }: { clientId: string }) {
  const q = useContents(clientId)
  return (
    <Card title="Calendário editorial" kicker="Conteúdos do cliente" padded={false}>
      {(q.data ?? []).length === 0 ? <EmptyState compact title="Nenhum conteúdo planejado" description="O módulo Calendário (Fase 2) traz as visões mensal, semanal e diária." /> : (
        <table className="w-full text-[13px]">
          <tbody>
            {q.data!.map((c) => (
              <tr key={c.id} className="border-b hairline last:border-0">
                <td className="w-36 py-3 pl-5 text-offwhite/60">{c.scheduled_at ? dateTime(c.scheduled_at) : 'Sem data'}</td>
                <td className="py-3"><p className="font-medium">{c.theme}</p><p className="text-[11px] text-offwhite/45">{network[c.network]} · {contentFormat[c.format]}{c.pillar && ` · ${c.pillar}`}</p></td>
                <td className="py-3"><Badge tone={approvalStatus[c.approval_status].tone}>{approvalStatus[c.approval_status].label}</Badge></td>
                <td className="py-3 pr-5 text-right"><Badge tone={publicationStatus[c.publication_status].tone}>{publicationStatus[c.publication_status].label}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Card>
  )
}

function ProductionTab({ clientId }: { clientId: string }) {
  const q = useQuery({
    queryKey: ['pieces', clientId],
    queryFn: async () => unwrap(await supabase.from('creative_pieces').select('id, title, category, due_date, approval_status, current_version').eq('client_id', clientId).order('due_date')) as
      { id: string; title: string; category: string; due_date: string | null; approval_status: keyof typeof approvalStatus; current_version: number }[],
  })
  return (
    <Card title="Produção criativa" padded={false}>
      {(q.data ?? []).length === 0 ? <EmptyState compact title="Nenhuma peça em produção" description="O módulo Produção (Fase 2) traz briefing, versões e feedback contextualizado." /> : (
        <ul>{q.data!.map((p) => (
          <li key={p.id} className="flex items-center gap-3 border-b hairline px-5 py-3 last:border-0">
            <span className="flex-1 text-[13px]">{p.title}</span>
            <span className="text-[11px] text-offwhite/45">v{p.current_version} · {p.category.replace('_', ' ')}</span>
            <Badge tone={approvalStatus[p.approval_status].tone}>{approvalStatus[p.approval_status].label}</Badge>
          </li>
        ))}</ul>
      )}
    </Card>
  )
}

function ApprovalsTab({ clientId }: { clientId: string }) {
  const team = useTeam()
  const names = new Map((team.data ?? []).map((p) => [p.id, p.full_name ?? p.email]))
  const q = useQuery({
    queryKey: ['approvals', clientId],
    queryFn: async () => unwrap(await supabase.from('approvals').select('*, content:contents(theme)').eq('client_id', clientId).order('decided_at', { ascending: false })) as (Approval & { content: { theme: string } | null })[],
  })
  const tone = { aprovado: 'lime', alteracao_solicitada: 'coral', reprovado: 'coral', comentario: 'neutral' } as const
  const label = { aprovado: 'Aprovado', alteracao_solicitada: 'Alteração solicitada', reprovado: 'Reprovado', comentario: 'Comentário' }
  return (
    <Card title="Registro de aprovações" kicker="Decisões humanas registradas" padded={false}>
      {(q.data ?? []).length === 0 ? <EmptyState compact title="Nenhuma aprovação registrada" /> : (
        <ul>{q.data!.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center gap-3 border-b hairline px-5 py-3 last:border-0">
            <Badge tone={tone[a.decision]}>{label[a.decision]}</Badge>
            <span className="flex-1 text-[13px]">{a.content?.theme ?? 'Peça criativa'} <span className="text-offwhite/40">· versão {a.version}</span></span>
            <span className="text-[12px] text-offwhite/50">{names.get(a.decided_by) ?? 'Cliente'} · {dateTime(a.decided_at)}</span>
            {a.comment && <p className="w-full text-[12px] text-offwhite/60">“{a.comment}”</p>}
          </li>
        ))}</ul>
      )}
    </Card>
  )
}

function PublicationsTab({ clientId }: { clientId: string }) {
  const q = useQuery({
    queryKey: ['publications', clientId],
    queryFn: async () => unwrap(await supabase.from('publications').select('*, content:contents(theme)').eq('client_id', clientId).order('scheduled_at', { ascending: false })) as
      { id: string; network: keyof typeof network; status: keyof typeof publicationStatus; scheduled_at: string | null; published_at: string | null; external_url: string | null; content: { theme: string } | null }[],
  })
  return (
    <Card title="Publicações" padded={false}>
      {(q.data ?? []).length === 0 ? <EmptyState compact title="Nenhuma publicação" description="Só conteúdos com aprovação registrada podem ser programados (módulo Publicações, Fase 3)." /> : (
        <ul>{q.data!.map((p) => (
          <li key={p.id} className="flex items-center gap-3 border-b hairline px-5 py-3 last:border-0">
            <Badge tone={publicationStatus[p.status].tone}>{publicationStatus[p.status].label}</Badge>
            <span className="flex-1 text-[13px]">{p.content?.theme}</span>
            <span className="text-[12px] text-offwhite/50">{network[p.network]} · {dateTime(p.published_at ?? p.scheduled_at)}</span>
          </li>
        ))}</ul>
      )}
    </Card>
  )
}

function PerformanceTab({ clientId }: { clientId: string }) {
  const q = useQuery({
    queryKey: ['performance', clientId],
    queryFn: async () => unwrap(await supabase.from('performance_metrics').select('*').eq('client_id', clientId).order('period_start', { ascending: false })) as
      { id: string; network: keyof typeof network; period_start: string; followers: number | null; reach: number | null; engagement: number | null; impressions: number | null; clicks: number | null; leads: number | null; conversions: number | null; source: string }[],
  })
  return (
    <Card title="Performance" kicker="Somente dados reais cadastrados ou recebidos de integrações" padded={false}>
      {(q.data ?? []).length === 0 ? <EmptyState compact title="Nenhuma métrica registrada" description="Nenhum número é estimado ou inventado. O módulo Performance (Fase 4) traz o lançamento mensal e os relatórios em PDF." /> : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-[13px]">
            <thead><tr className="border-b hairline text-left text-[11px] uppercase tracking-[0.1em] text-offwhite/40">
              <th className="py-3 pl-5 font-medium">Período</th><th className="font-medium">Rede</th><th className="font-medium">Seguidores</th><th className="font-medium">Alcance</th>
              <th className="font-medium">Engajamento</th><th className="font-medium">Cliques</th><th className="font-medium">Leads</th><th className="pr-5 font-medium">Fonte</th>
            </tr></thead>
            <tbody>{q.data!.map((m) => (
              <tr key={m.id} className="border-b hairline last:border-0">
                <td className="py-3 pl-5">{date(m.period_start, 'MMM yyyy')}</td><td>{network[m.network]}</td><td>{number(m.followers)}</td><td>{number(m.reach)}</td>
                <td>{number(m.engagement)}</td><td>{number(m.clicks)}</td><td>{number(m.leads)}</td><td className="pr-5 text-offwhite/50">{m.source}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </Card>
  )
}

function FinanceTab({ clientId }: { clientId: string }) {
  const q = useFinance(true, clientId)
  const rows = (q.data ?? []).filter((f) => f.status !== 'cancelado')
  const received = rows.filter((f) => f.type === 'receita' && f.status === 'pago').reduce((s, f) => s + Number(f.amount), 0)
  const open = rows.filter((f) => f.type === 'receita' && f.status !== 'pago').reduce((s, f) => s + Number(f.amount), 0)
  const late = rows.filter((f) => f.type === 'receita' && f.status === 'atrasado').reduce((s, f) => s + Number(f.amount), 0)
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Kpi label="Recebido" value={money(received)} tone="lime" />
        <Kpi label="A receber" value={money(open)} tone="roxo" />
        <Kpi label="Em atraso" value={money(late)} tone={late ? 'coral' : 'neutral'} />
      </div>
      <Card title="Lançamentos" padded={false}>
        {(q.data ?? []).length === 0 ? <EmptyState compact title="Sem lançamentos" description="O módulo Financeiro (Fase 4) traz contas a pagar e receber." /> : (
          <table className="w-full text-[13px]"><tbody>
            {q.data!.map((f) => (
              <tr key={f.id} className="border-b hairline last:border-0">
                <td className="py-3 pl-5 text-offwhite/55">{date(f.competence_date, 'MMM yyyy')}</td>
                <td className="py-3">{f.description}</td>
                <td className="py-3 text-offwhite/55">vence {shortDate(f.due_date)}</td>
                <td className="py-3"><Badge tone={financeStatus[f.status].tone}>{financeStatus[f.status].label}</Badge></td>
                <td className={`py-3 pr-5 text-right font-display ${f.type === 'despesa' ? 'text-coral' : ''}`}>{f.type === 'despesa' ? '−' : ''}{money(f.amount)}</td>
              </tr>
            ))}
          </tbody></table>
        )}
      </Card>
    </div>
  )
}

