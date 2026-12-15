import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek, subMonths } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  AlertTriangle, ArrowUpRight, BadgeCheck, CalendarClock, FolderKanban, ListChecks, Send, Users, Wallet, TrendingDown, Percent,
} from 'lucide-react'
import { Avatar, Badge, Card, EmptyState, Kpi, PageHeader, PageLoader, Progress, Select } from '@/components/ui'
import { ActivityFeed } from '@/components/shared/ActivityFeed'
import { useClients, useContents, useFinance, useProjects, useStaff, useTasks } from '@/hooks/data'
import { activeStages, priority as priorityMeta, stageLabel, taskStatuses } from '@/lib/labels'
import { clientName, daysUntil, dueLabel, money, moneyCompact, percent, shortDate, toDate, todayISO } from '@/lib/format'
import { useAuth } from '@/features/auth/AuthProvider'
import { useCreate } from '@/features/create/CreateProvider'
import { cn } from '@/lib/cn'

const PERIODS = [
  { value: '1', label: 'Este mês' },
  { value: '3', label: 'Últimos 3 meses' },
  { value: '6', label: 'Últimos 6 meses' },
  { value: '12', label: 'Últimos 12 meses' },
]

export function OverviewPage() {
  const { profile, isManager } = useAuth()
  const { openTask } = useCreate()
  const navigate = useNavigate()
  const [period, setPeriod] = useState('6')
  const [clientId, setClientId] = useState('')

  const clients = useClients()
  const projects = useProjects()
  const tasks = useTasks()
  const contents = useContents()
  const finance = useFinance(isManager)
  const staff = useStaff()

  const today = todayISO()
  const months = Number(period)
  const periodStart = format(startOfMonth(subMonths(new Date(), months - 1)), 'yyyy-MM-dd')

  const d = useMemo(() => {
    const byClient = <T extends { client_id: string | null }>(xs: T[]) => (clientId ? xs.filter((x) => x.client_id === clientId) : xs)
    const allClients = clients.data ?? []
    const P = byClient(projects.data ?? [])
    const T = byClient((tasks.data ?? []).filter((t) => !t.parent_task_id))
    const C = byClient(contents.data ?? [])
    const F = byClient(finance.data ?? []).filter((f) => f.status !== 'cancelado')

    const openTasks = T.filter((t) => t.status !== 'concluida')
    const late = openTasks.filter((t) => t.due_date && t.due_date < today)
    const activeProjects = P.filter((p) => activeStages.includes(p.stage))
    const awaiting = C.filter((c) => c.approval_status === 'aguardando_cliente' || c.approval_status === 'em_revisao_interna')
    const scheduled = C.filter((c) => c.publication_status === 'programado')

    // Finanças: série mensal do período
    const series = Array.from({ length: months }, (_, i) => {
      const m = startOfMonth(subMonths(new Date(), months - 1 - i))
      const key = format(m, 'yyyy-MM')
      const inMonth = F.filter((f) => f.competence_date.startsWith(key))
      const receita = inMonth.filter((f) => f.type === 'receita').reduce((s, f) => s + Number(f.amount), 0)
      const despesa = inMonth.filter((f) => f.type === 'despesa').reduce((s, f) => s + Number(f.amount), 0)
      return { key, label: format(m, months > 6 ? 'MMM' : 'MMM yy', { locale: ptBR }), receita, despesa }
    })
    const cur = series[series.length - 1]
    const inPeriod = F.filter((f) => f.competence_date >= periodStart)
    const revenue = inPeriod.filter((f) => f.type === 'receita').reduce((s, f) => s + Number(f.amount), 0)
    const expenses = inPeriod.filter((f) => f.type === 'despesa').reduce((s, f) => s + Number(f.amount), 0)
    const overdueReceivable = F.filter((f) => f.type === 'receita' && f.status === 'atrasado')

    // Distribuição de tarefas
    const statusDist = taskStatuses.map((s) => ({ ...s, count: T.filter((t) => t.status === s.key).length }))

    // Carga de trabalho por pessoa (tarefas abertas)
    const workload = (staff.data ?? []).map((p) => {
      const mine = openTasks.filter((t) => t.assignee_id === p.id)
      const hours = mine.reduce((s, t) => s + Math.max(0, Number(t.estimate_hours ?? 0) - Number(t.spent_hours ?? 0)), 0)
      return { p, open: mine.length, late: mine.filter((t) => t.due_date && t.due_date < today).length, hours, load: hours / Math.max(1, Number(p.weekly_capacity_hours)) }
    }).sort((a, b) => b.load - a.load)

    // Próximas entregas (tarefas e projetos nos próximos 14 dias)
    const upcoming = [
      ...openTasks.filter((t) => t.due_date && t.due_date >= today && daysUntil(t.due_date) <= 14)
        .map((t) => ({ kind: 'tarefa' as const, id: t.id, title: t.title, date: t.due_date!, sub: t.project?.name ?? (t.client ? clientName(t.client) : 'Interno'), color: t.client?.color })),
      ...P.filter((p) => p.due_date && p.stage !== 'concluido' && p.due_date >= today && daysUntil(p.due_date) <= 14)
        .map((p) => ({ kind: 'projeto' as const, id: p.id, title: p.name, date: p.due_date!, sub: clientName(p.client), color: p.client?.color })),
    ].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 7)

    // Ranking de projetos por prioridade (e prazo)
    const ranking = [...activeProjects].sort((a, b) =>
      priorityMeta[b.priority].weight - priorityMeta[a.priority].weight || (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999')).slice(0, 6)

    // Clientes que precisam de atenção
    const attention = allClients.filter((c) => !clientId || c.id === clientId).map((c) => {
      const reasons: string[] = []
      const cl = late.filter((t) => t.client_id === c.id).length
      if (cl) reasons.push(`${cl} tarefa${cl > 1 ? 's' : ''} atrasada${cl > 1 ? 's' : ''}`)
      if (c.contract_end && c.status !== 'encerrado' && daysUntil(c.contract_end) <= 30) reasons.push(daysUntil(c.contract_end) < 0 ? 'contrato vencido' : `contrato vence em ${daysUntil(c.contract_end)} dias`)
      const ch = C.filter((x) => x.client_id === c.id && x.approval_status === 'alteracao_solicitada').length
      if (ch) reasons.push(`${ch} alteração${ch > 1 ? 'ões' : ''} solicitada${ch > 1 ? 's' : ''}`)
      const od = overdueReceivable.filter((f) => f.client_id === c.id).length
      if (od) reasons.push('pagamento em atraso')
      if (c.status === 'pausado') reasons.push('relacionamento pausado')
      return { c, reasons }
    }).filter((x) => x.reasons.length).slice(0, 5)

    // Alertas operacionais
    const alerts: { tone: 'coral' | 'roxo'; text: string; to: string }[] = []
    if (late.length) alerts.push({ tone: 'coral', text: `${late.length} tarefa${late.length > 1 ? 's' : ''} atrasada${late.length > 1 ? 's' : ''}`, to: '/tarefas?visao=atrasadas' })
    const lateProjects = P.filter((p) => p.due_date && p.due_date < today && p.stage !== 'concluido')
    if (lateProjects.length) alerts.push({ tone: 'coral', text: `${lateProjects.length} projeto${lateProjects.length > 1 ? 's' : ''} com prazo vencido`, to: '/projetos?visao=lista' })
    const blocked = openTasks.filter((t) => t.status === 'bloqueada')
    if (blocked.length) alerts.push({ tone: 'roxo', text: `${blocked.length} tarefa${blocked.length > 1 ? 's' : ''} bloqueada${blocked.length > 1 ? 's' : ''}`, to: '/tarefas' })
    const overloaded = workload.filter((w) => w.load > 1)
    if (overloaded.length) alerts.push({ tone: 'roxo', text: `${overloaded.length} pessoa${overloaded.length > 1 ? 's' : ''} acima da capacidade semanal`, to: '/equipe' })
    if (isManager && overdueReceivable.length) alerts.push({ tone: 'coral', text: `${overdueReceivable.length} recebimento${overdueReceivable.length > 1 ? 's' : ''} em atraso`, to: '/clientes' })

    // Calendário (marcações do mês)
    const marks = new Map<string, { tasks: number; contents: number }>()
    for (const t of openTasks) if (t.due_date) { const m = marks.get(t.due_date) ?? { tasks: 0, contents: 0 }; m.tasks++; marks.set(t.due_date, m) }
    for (const c of C) if (c.scheduled_at) { const k = format(toDate(c.scheduled_at), 'yyyy-MM-dd'); const m = marks.get(k) ?? { tasks: 0, contents: 0 }; m.contents++; marks.set(k, m) }

    return {
      activeClients: allClients.filter((c) => c.status === 'ativo').length,
      onboarding: allClients.filter((c) => c.status === 'onboarding').length,
      activeProjects, openTasks, late, awaiting, scheduled, series, cur, revenue, expenses,
      statusDist, workload, upcoming, ranking, attention, alerts, marks, totalTasks: T.length,
    }
  }, [clients.data, projects.data, tasks.data, contents.data, finance.data, staff.data, clientId, months, periodStart, today, isManager])

  if (clients.isLoading || projects.isLoading || tasks.isLoading) return <PageLoader />

  const margin = d.revenue > 0 ? (d.revenue - d.expenses) / d.revenue : null
  const hasFinance = (finance.data ?? []).length > 0
  const firstName = profile?.full_name?.split(' ')[0]

  return (
    <div>
      <PageHeader kicker={format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR })} title={<>Olá{firstName ? `, ${firstName}` : ''}. <span className="text-offwhite/40">Sua agência hoje.</span></>}
        actions={<>
          <Select value={clientId} onChange={(e) => setClientId(e.target.value)} className="h-9 w-48 py-1.5 text-[13px]" aria-label="Filtrar por cliente">
            <option value="">Todos os clientes</option>
            {(clients.data ?? []).map((c) => <option key={c.id} value={c.id}>{clientName(c)}</option>)}
          </Select>
          <Select value={period} onChange={(e) => setPeriod(e.target.value)} className="h-9 w-44 py-1.5 text-[13px]" aria-label="Período">
            {PERIODS.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
          </Select>
        </>} />

      {(clients.data ?? []).length === 0 && (
        <div className="editorial relative mb-6 overflow-hidden p-6 animate-fade-up">
          <div aria-hidden className="z-bar absolute -right-10 top-10 h-3 w-64 bg-lime" />
          <p className="kicker !text-carvao/60">Primeiros passos</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em]">Cadastre o primeiro cliente</h2>
          <p className="mt-2 max-w-xl text-[14px] text-carvao/70">A estrutura inicial de trabalho é criada automaticamente. Para explorar a plataforma antes, carregue os dados demonstrativos em <Link to="/configuracoes" className="font-semibold underline">Configurações</Link>.</p>
        </div>
      )}

      {/* KPIs operacionais */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Kpi label="Clientes ativos" value={d.activeClients} hint={d.onboarding ? `+${d.onboarding} em onboarding` : 'carteira atual'} tone="lime" icon={<Users className="h-3.5 w-3.5" />} onClick={() => navigate('/clientes')} />
        <Kpi label="Projetos em andamento" value={d.activeProjects.length} hint="planejado → aprovado" tone="roxo" icon={<FolderKanban className="h-3.5 w-3.5" />} onClick={() => navigate('/projetos')} />
        <Kpi label="Tarefas pendentes" value={d.openTasks.length} hint={d.late.length ? <span className="text-coral">{d.late.length} atrasadas</span> : 'nenhuma atrasada'} tone={d.late.length ? 'coral' : 'neutral'} icon={<ListChecks className="h-3.5 w-3.5" />} onClick={() => navigate('/tarefas')} />
        <Kpi label="Aguardando aprovação" value={d.awaiting.length} hint="revisão interna + cliente" tone="roxo" icon={<BadgeCheck className="h-3.5 w-3.5" />} />
        <Kpi label="Publicações programadas" value={d.scheduled.length} hint="com aprovação registrada" icon={<Send className="h-3.5 w-3.5" />} />
      </div>

      {/* Financeiro */}
      {isManager && (
        <div className="mt-3 grid grid-cols-2 gap-3 xl:grid-cols-[repeat(3,1fr)_2fr]">
          <Kpi label="Receita do mês" value={moneyCompact(d.cur?.receita ?? 0)} hint={`${money(d.revenue)} no período`} tone="lime" icon={<Wallet className="h-3.5 w-3.5" />} />
          <Kpi label="Despesas do mês" value={moneyCompact(d.cur?.despesa ?? 0)} hint={`${money(d.expenses)} no período`} tone="coral" icon={<TrendingDown className="h-3.5 w-3.5" />} />
          <Kpi label="Margem operacional" value={percent(margin)} hint="no período selecionado" tone={margin != null && margin < 0 ? 'coral' : 'lime'} icon={<Percent className="h-3.5 w-3.5" />} />
          <Card className="col-span-2 xl:col-span-1" padded={false}>
            <div className="flex items-center justify-between px-5 pt-4">
              <p className="text-[12px] text-offwhite/55">Evolução mensal</p>
              <div className="flex gap-3 text-[11px] text-offwhite/60">
                <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-lime" />Receitas</span>
                <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-coral" />Despesas</span>
              </div>
            </div>
            {hasFinance ? (
              <div className="h-[130px] px-2 pb-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={d.series} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gRec" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#B7F34A" stopOpacity={0.3} /><stop offset="100%" stopColor="#B7F34A" stopOpacity={0} /></linearGradient>
                    </defs>
                    <CartesianGrid stroke="rgba(245,242,235,.06)" vertical={false} />
                    <XAxis dataKey="label" tick={{ fill: 'rgba(245,242,235,.45)', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={(v) => moneyCompact(v)} tick={{ fill: 'rgba(245,242,235,.35)', fontSize: 10 }} axisLine={false} tickLine={false} width={58} />
                    <Tooltip cursor={{ stroke: 'rgba(245,242,235,.25)' }}
                      contentStyle={{ background: '#222221', border: '1px solid rgba(245,242,235,.12)', borderRadius: 12, fontSize: 12 }}
                      labelStyle={{ color: '#F5F2EB', fontWeight: 600 }} itemStyle={{ color: '#F5F2EB' }}
                      formatter={(v, n) => [money(Number(v)), n === 'receita' ? 'Receitas' : 'Despesas']} />
                    <Area type="monotone" dataKey="receita" stroke="#B7F34A" strokeWidth={2} fill="url(#gRec)" dot={false} activeDot={{ r: 4, stroke: '#1C1C1B', strokeWidth: 2 }} />
                    <Area type="monotone" dataKey="despesa" stroke="#FF705D" strokeWidth={2} fill="transparent" dot={false} activeDot={{ r: 4, stroke: '#1C1C1B', strokeWidth: 2 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : <p className="px-5 py-8 text-[13px] text-offwhite/40">Sem lançamentos financeiros ainda.</p>}
          </Card>
        </div>
      )}

      <div className="mt-6 grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <div className="flex flex-col gap-4">
          {/* Alertas */}
          {d.alerts.length > 0 && (
            <div className="flex flex-wrap gap-2 animate-fade-up">
              {d.alerts.map((a) => (
                <Link key={a.text} to={a.to} className={cn('inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] transition-colors',
                  a.tone === 'coral' ? 'border-coral/35 bg-coral/10 text-coral hover:bg-coral/15' : 'border-roxo/40 bg-roxo/12 text-[#b3abff] hover:bg-roxo/20')}>
                  <AlertTriangle className="h-3.5 w-3.5" />{a.text}<ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                </Link>
              ))}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Próximas entregas" kicker="14 dias">
              {d.upcoming.length === 0 ? <EmptyState compact title="Nada nos próximos 14 dias" /> : (
                <ul className="-my-2">
                  {d.upcoming.map((u) => {
                    const due = dueLabel(u.date)
                    return (
                      <li key={u.kind + u.id}>
                        <button onClick={() => (u.kind === 'tarefa' ? openTask(u.id) : navigate(`/projetos/${u.id}`))}
                          className="flex w-full items-center gap-3 border-b hairline py-2.5 text-left last:border-0 hover:text-lime">
                          <span className="h-8 w-1 shrink-0 rounded-full" style={{ background: u.color ?? '#3A3A38' }} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium">{u.title}</span>
                            <span className="block truncate text-[11px] text-offwhite/45">{u.kind === 'projeto' ? 'Projeto · ' : ''}{u.sub}</span>
                          </span>
                          {due && <Badge tone={due.tone}>{due.text}</Badge>}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </Card>

            <Card title="Tarefas por status" kicker={`${d.totalTasks} tarefas`}>
              {d.totalTasks === 0 ? <EmptyState compact title="Sem tarefas" /> : (
                <ul className="flex flex-col gap-3">
                  {d.statusDist.map((s) => (
                    <li key={s.key}>
                      <div className="mb-1 flex justify-between text-[12px]"><span className="text-offwhite/70">{s.label}</span><span className="font-display font-semibold">{s.count}</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-offwhite/6" title={`${s.label}: ${s.count}`}>
                        <div className={cn('h-full rounded-full transition-[width] duration-500',
                          s.tone === 'lime' ? 'bg-lime' : s.tone === 'coral' ? 'bg-coral' : s.tone === 'roxo' ? 'bg-roxo' : 'bg-offwhite/45')}
                          style={{ width: `${(s.count / d.totalTasks) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          <Card title="Projetos por prioridade" kicker="Ranking" action={<Link to="/projetos" className="text-[12px] text-offwhite/50 hover:text-lime">Ver todos</Link>} padded={false}>
            {d.ranking.length === 0 ? <EmptyState compact title="Nenhum projeto em andamento" /> : (
              <table className="w-full text-[13px]">
                <tbody>
                  {d.ranking.map((p, i) => (
                    <tr key={p.id} onClick={() => navigate(`/projetos/${p.id}`)} className="cursor-pointer border-b hairline last:border-0 hover:bg-offwhite/[0.03]">
                      <td className="w-14 py-3 pl-5 pr-2 font-display text-[18px] font-semibold text-offwhite/25">{String(i + 1).padStart(2, '0')}</td>
                      <td className="py-3 pr-3">
                        <p className="font-medium">{p.name}</p>
                        <p className="text-[11px] text-offwhite/45">{clientName(p.client)} · {stageLabel[p.stage]}</p>
                      </td>
                      <td className="hidden w-32 py-3 pr-3 sm:table-cell"><Progress value={p.progress} /><span className="text-[11px] text-offwhite/45">{p.progress}%</span></td>
                      <td className="py-3 pr-3"><Badge tone={priorityMeta[p.priority].tone}>{priorityMeta[p.priority].label}</Badge></td>
                      <td className="hidden py-3 pr-5 text-right text-[12px] text-offwhite/55 md:table-cell">{p.due_date ? shortDate(p.due_date) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </Card>

          <Card title="Carga de trabalho" kicker="Horas restantes estimadas ÷ capacidade semanal" action={<Link to="/equipe" className="text-[12px] text-offwhite/50 hover:text-lime">Equipe</Link>}>
            {d.workload.length === 0 ? <EmptyState compact title="Sem equipe cadastrada" /> : (
              <ul className="flex flex-col gap-3">
                {d.workload.map((w) => (
                  <li key={w.p.id} className="flex items-center gap-3">
                    <Avatar name={w.p.full_name ?? w.p.email} size={30} />
                    <div className="min-w-0 flex-1">
                      <div className="mb-1 flex justify-between gap-2 text-[12px]">
                        <span className="truncate font-medium">{w.p.full_name ?? w.p.email}</span>
                        <span className={cn(w.load > 1 ? 'text-coral' : 'text-offwhite/50')}>{w.open} tarefas · {w.hours.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}h / {Number(w.p.weekly_capacity_hours)}h</span>
                      </div>
                      <Progress value={w.load * 100} tone={w.load > 1 ? 'coral' : w.load > 0.8 ? 'roxo' : 'lime'} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <MiniCalendar marks={d.marks} />
          <Card title="Clientes que precisam de atenção" kicker="Atenção">
            {d.attention.length === 0 ? <EmptyState compact title="Nenhum cliente em alerta" /> : (
              <ul className="-my-2">
                {d.attention.map(({ c, reasons }) => (
                  <li key={c.id}>
                    <Link to={`/clientes/${c.id}`} className="flex items-start gap-3 border-b hairline py-2.5 last:border-0 hover:text-lime">
                      <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: c.color ?? '#FF705D' }} />
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium">{clientName(c)}</span>
                        <span className="block text-[12px] text-coral/90">{reasons.join(' · ')}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Atividades recentes" kicker="Histórico">
            <ActivityFeed clientId={clientId || undefined} limit={10} />
          </Card>
        </div>
      </div>
    </div>
  )
}

function MiniCalendar({ marks }: { marks: Map<string, { tasks: number; contents: number }> }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const days = eachDayOfInterval({ start: startOfWeek(month, { weekStartsOn: 0 }), end: endOfWeek(endOfMonth(month), { weekStartsOn: 0 }) })
  const today = todayISO()
  return (
    <Card title={<span className="capitalize">{format(month, 'MMMM yyyy', { locale: ptBR })}</span>} kicker="Calendário de atividades"
      action={<div className="flex gap-1">
        <button onClick={() => setMonth((m) => addMonths(m, -1))} className="rounded-full px-2 text-offwhite/50 hover:text-offwhite" aria-label="Mês anterior">‹</button>
        <button onClick={() => setMonth((m) => addMonths(m, 1))} className="rounded-full px-2 text-offwhite/50 hover:text-offwhite" aria-label="Próximo mês">›</button>
      </div>}>
      <div className="grid grid-cols-7 gap-1 text-center">
        {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x, i) => <span key={i} className="pb-1 text-[10px] font-semibold text-offwhite/35">{x}</span>)}
        {days.map((day) => {
          const k = format(day, 'yyyy-MM-dd')
          const m = marks.get(k)
          return (
            <div key={k} title={m ? `${m.tasks} tarefa(s) · ${m.contents} conteúdo(s)` : undefined}
              className={cn('flex aspect-square flex-col items-center justify-center rounded-lg text-[12px]',
                !isSameMonth(day, month) && 'text-offwhite/20',
                k === today && 'bg-lime font-bold text-carvao',
                k !== today && m && 'bg-offwhite/[0.05]')}>
              {format(day, 'd')}
              {m && <span className="mt-0.5 flex gap-0.5">
                {m.tasks > 0 && <i className={cn('h-1 w-1 rounded-full', k === today ? 'bg-carvao' : 'bg-lime')} />}
                {m.contents > 0 && <i className="h-1 w-1 rounded-full bg-roxo" />}
              </span>}
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex gap-4 text-[11px] text-offwhite/50">
        <span className="flex items-center gap-1.5"><CalendarClock className="h-3 w-3 text-lime" />Prazos de tarefas</span>
        <span className="flex items-center gap-1.5"><i className="h-1.5 w-1.5 rounded-full bg-roxo" />Conteúdos</span>
      </div>
    </Card>
  )
}
