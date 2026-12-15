import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LayoutGrid, List, Plus, Search, Users } from 'lucide-react'
import { Avatar, Badge, Button, EmptyState, Input, PageHeader, PageLoader, Segmented, Select } from '@/components/ui'
import { useClients, useProjects, useTeam } from '@/hooks/data'
import { activeStages, clientStatus } from '@/lib/labels'
import { clientName, daysUntil, money, shortDate } from '@/lib/format'
import { useCreate } from '@/features/create/CreateProvider'
import { useAuth } from '@/features/auth/AuthProvider'
import type { ClientStatus } from '@/lib/types'

export function ClientsPage() {
  const clients = useClients()
  const projects = useProjects()
  const team = useTeam()
  const { newClient } = useCreate()
  const { isManager } = useAuth()
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<'' | ClientStatus>('')
  const [segment, setSegment] = useState('')
  const [view, setView] = useState<'tabela' | 'cards'>(() => (localStorage.getItem('zg:clients-view') as 'tabela' | 'cards') ?? 'tabela')

  const names = new Map((team.data ?? []).map((p) => [p.id, p.full_name ?? p.email]))
  const activeByClient = useMemo(() => {
    const m = new Map<string, number>()
    for (const p of projects.data ?? []) if (activeStages.includes(p.stage)) m.set(p.client_id, (m.get(p.client_id) ?? 0) + 1)
    return m
  }, [projects.data])

  const segments = [...new Set((clients.data ?? []).map((c) => c.segment).filter(Boolean))] as string[]
  const list = (clients.data ?? []).filter((c) => {
    if (status && c.status !== status) return false
    if (segment && c.segment !== segment) return false
    if (q) {
      const s = q.toLowerCase()
      return [c.company_name, c.trade_name, c.cnpj, c.contact_name, c.email, c.city].some((x) => x?.toLowerCase().includes(s))
    }
    return true
  })

  const counts = Object.fromEntries(Object.keys(clientStatus).map((k) => [k, (clients.data ?? []).filter((c) => c.status === k).length]))
  const mrr = (clients.data ?? []).filter((c) => c.status === 'ativo').reduce((s, c) => s + Number(c.monthly_fee ?? 0), 0)

  if (clients.isLoading) return <PageLoader />

  return (
    <div>
      <PageHeader kicker="CRM" title="Clientes"
        description={<>{counts.ativo ?? 0} ativos · {counts.onboarding ?? 0} em onboarding{isManager && mrr > 0 && <> · <span className="text-lime">{money(mrr)}</span> em mensalidades ativas</>}</>}
        actions={<Button onClick={newClient} icon={<Plus className="h-4 w-4" />}>Novo cliente</Button>} />

      <div className="mb-4 flex flex-col gap-2 md:flex-row md:items-center">
        <div className="relative flex-1 md:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-offwhite/35" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome, CNPJ, contato, cidade…" className="h-9 py-1.5 pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['', 'ativo', 'onboarding', 'prospect', 'pausado', 'encerrado'] as const).map((s) => (
            <button key={s || 'todos'} onClick={() => setStatus(s)}
              className={`h-9 rounded-full border px-3 text-[12px] transition-colors ${status === s ? 'border-offwhite bg-offwhite font-semibold text-carvao' : 'border-offwhite/12 text-offwhite/60 hover:border-offwhite/30'}`}>
              {s ? clientStatus[s].label : 'Todos'} <span className="opacity-60">{s ? counts[s] ?? 0 : clients.data?.length}</span>
            </button>
          ))}
        </div>
        {segments.length > 0 && (
          <Select value={segment} onChange={(e) => setSegment(e.target.value)} className="h-9 w-44 py-1.5 text-[13px]" aria-label="Segmento">
            <option value="">Todos os segmentos</option>
            {segments.map((s) => <option key={s}>{s}</option>)}
          </Select>
        )}
        <Segmented className="md:ml-auto" value={view} onChange={(v) => { setView(v); localStorage.setItem('zg:clients-view', v) }}
          options={[{ value: 'tabela', label: 'Lista', icon: <List className="h-3.5 w-3.5" /> }, { value: 'cards', label: 'Cards', icon: <LayoutGrid className="h-3.5 w-3.5" /> }]} />
      </div>

      {list.length === 0 ? (
        <div className="surface">
          <EmptyState icon={<Users className="h-5 w-5" />} title={clients.data?.length ? 'Nenhum cliente com esses filtros' : 'Nenhum cliente cadastrado'}
            description={clients.data?.length ? 'Ajuste a busca ou os filtros.' : 'Cadastre o primeiro cliente: a estratégia e um projeto de onboarding são criados automaticamente.'}
            action={!clients.data?.length && <Button onClick={newClient} icon={<Plus className="h-4 w-4" />}>Cadastrar cliente</Button>} />
        </div>
      ) : view === 'tabela' ? (
        <div className="surface overflow-x-auto animate-fade-up">
          <table className="w-full min-w-[760px] text-[13px]">
            <thead>
              <tr className="border-b hairline text-left text-[11px] uppercase tracking-[0.1em] text-offwhite/40">
                <th className="py-3 pl-5 font-medium">Cliente</th>
                <th className="py-3 font-medium">Status</th>
                <th className="py-3 font-medium">Plano</th>
                {isManager && <th className="py-3 font-medium">Mensalidade</th>}
                <th className="py-3 font-medium">Responsável</th>
                <th className="py-3 font-medium">Projetos ativos</th>
                <th className="py-3 pr-5 font-medium">Fim do contrato</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => {
                const days = c.contract_end ? daysUntil(c.contract_end) : null
                return (
                  <tr key={c.id} onClick={() => navigate(`/clientes/${c.id}`)} className="cursor-pointer border-b hairline last:border-0 hover:bg-offwhite/[0.03]">
                    <td className="py-3 pl-5">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl font-display text-[13px] font-bold text-carvao" style={{ background: c.color ?? '#F5F2EB' }}>
                          {clientName(c).replace(/^DEMO · /, '').slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold">{clientName(c)} {c.is_demo && <Badge tone="muted" className="ml-1">demo</Badge>}</p>
                          <p className="truncate text-[11px] text-offwhite/45">{c.segment ?? c.company_name}</p>
                        </div>
                      </div>
                    </td>
                    <td><Badge tone={clientStatus[c.status].tone} dot>{clientStatus[c.status].label}</Badge></td>
                    <td className="text-offwhite/70">{c.plan ?? '—'}</td>
                    {isManager && <td className="font-display">{c.monthly_fee ? money(c.monthly_fee) : '—'}</td>}
                    <td>{c.account_manager_id ? <span className="flex items-center gap-2"><Avatar name={names.get(c.account_manager_id)} size={22} /><span className="text-offwhite/70">{names.get(c.account_manager_id)?.split(' ')[0]}</span></span> : <span className="text-offwhite/35">—</span>}</td>
                    <td className="font-display">{activeByClient.get(c.id) ?? 0}</td>
                    <td className="pr-5">
                      {c.contract_end ? <span className={days != null && days <= 30 ? 'text-coral' : 'text-offwhite/60'}>{shortDate(c.contract_end)}{days != null && days <= 30 && days >= 0 && ` · ${days}d`}</span> : <span className="text-offwhite/35">—</span>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((c) => (
            <button key={c.id} onClick={() => navigate(`/clientes/${c.id}`)} className="surface surface-hover group relative overflow-hidden p-5 text-left animate-fade-up">
              <span aria-hidden className="z-bar absolute -right-6 top-6 h-2 w-28 transition-all duration-300 group-hover:w-36" style={{ background: c.color ?? '#F5F2EB' }} />
              <Badge tone={clientStatus[c.status].tone} dot>{clientStatus[c.status].label}</Badge>
              <h3 className="mt-4 truncate text-lg font-semibold tracking-[-0.02em]">{clientName(c)}</h3>
              <p className="truncate text-[12px] text-offwhite/45">{c.segment ?? c.company_name}</p>
              <div className="mt-5 grid grid-cols-3 gap-2 border-t hairline pt-3 text-[11px] text-offwhite/45">
                <div><p>Plano</p><p className="truncate text-[13px] text-offwhite">{c.plan ?? '—'}</p></div>
                <div><p>Projetos</p><p className="font-display text-[13px] text-offwhite">{activeByClient.get(c.id) ?? 0} ativos</p></div>
                <div><p>Desde</p><p className="text-[13px] text-offwhite">{c.start_date ? shortDate(c.start_date) : '—'}</p></div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
