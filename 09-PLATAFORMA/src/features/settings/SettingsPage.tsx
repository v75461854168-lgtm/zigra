import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Database, PlugZap, Trash2, Workflow } from 'lucide-react'
import { Badge, Button, Card, ConfirmDialog, EmptyState, PageHeader } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useAutomationRuns, useAutomations, useInvalidate, useServices, useTemplates } from '@/hooks/data'
import { supabase, unwrap } from '@/lib/supabase'
import { fromNow, money } from '@/lib/format'
import { network } from '@/lib/labels'
import { useAuth } from '@/features/auth/AuthProvider'
import { cn } from '@/lib/cn'

export function SettingsPage() {
  const { isAdmin, isManager } = useAuth()
  return (
    <div>
      <PageHeader kicker="Sistema" title="Configurações" description="Automações, catálogo de serviços, modelos de projeto, integrações e dados demonstrativos." />
      <div className="grid gap-4 xl:grid-cols-2">
        <AutomationsCard canEdit={isManager} />
        <RunsCard />
        <ServicesCard />
        <TemplatesCard />
        <IntegrationsCard />
        {isAdmin && <DemoCard />}
      </div>
    </div>
  )
}

function AutomationsCard({ canEdit }: { canEdit: boolean }) {
  const q = useAutomations()
  const toast = useToast()
  const invalidate = useInvalidate()
  async function toggle(key: string, enabled: boolean) {
    const { error } = await supabase.from('automations').update({ enabled }).eq('key', key)
    if (error) return toast.error(error)
    invalidate(['automations'])
  }
  return (
    <Card title="Automações" kicker="Regras executadas no banco" padded={false}>
      <ul>
        {(q.data ?? []).map((a) => (
          <li key={a.key} className="flex items-start gap-3 border-b hairline px-5 py-3 last:border-0">
            <Workflow className={cn('mt-0.5 h-4 w-4 shrink-0', a.enabled ? 'text-lime' : 'text-offwhite/30')} />
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium">{a.name} {a.external && <Badge tone="coral" className="ml-1">ação externa</Badge>}</p>
              <p className="text-[12px] text-offwhite/50">{a.description}</p>
            </div>
            <button role="switch" aria-checked={a.enabled} aria-label={a.name} disabled={!canEdit || a.external}
              title={a.external ? 'Exige integração conectada e autorização explícita (Fase 5).' : undefined}
              onClick={() => toggle(a.key, !a.enabled)}
              className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-40', a.enabled ? 'bg-lime' : 'bg-offwhite/15')}>
              <span className={cn('absolute top-0.5 h-5 w-5 rounded-full transition-all', a.enabled ? 'left-[22px] bg-carvao' : 'left-0.5 bg-offwhite')} />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function RunsCard() {
  const q = useAutomationRuns()
  return (
    <Card title="Histórico de automações" kicker="Execuções e falhas" padded={false}>
      {(q.data ?? []).length === 0 ? <EmptyState compact title="Nenhuma execução registrada" /> : (
        <ul className="max-h-[420px] overflow-y-auto">
          {q.data!.map((r) => (
            <li key={r.id} className="flex items-start gap-3 border-b hairline px-5 py-2.5 last:border-0">
              <Badge tone={r.status === 'sucesso' ? 'lime' : r.status === 'falha' ? 'coral' : 'muted'}>{r.status}</Badge>
              <span className="min-w-0 flex-1 text-[12px] text-offwhite/75">{r.message}</span>
              <span className="shrink-0 text-[11px] text-offwhite/35">{fromNow(r.created_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function ServicesCard() {
  const q = useServices()
  const kind = { entrada: 'Entrada', recorrente: 'Recorrente', projeto: 'Projeto' }
  return (
    <Card title="Catálogo de serviços" kicker="Valores de referência · 04-COMERCIAL" padded={false}>
      <ul>
        {(q.data ?? []).map((s) => (
          <li key={s.id} className="flex items-center gap-3 border-b hairline px-5 py-2.5 last:border-0">
            <Badge tone={s.kind === 'recorrente' ? 'lime' : s.kind === 'entrada' ? 'roxo' : 'neutral'}>{kind[s.kind]}</Badge>
            <span className="flex-1 text-[13px]">{s.name}</span>
            <span className="font-display text-[13px] text-offwhite/70">
              {s.price_min === s.price_max ? money(s.price_min) : `${money(s.price_min)} – ${money(s.price_max)}`}{s.kind === 'recorrente' && <span className="text-offwhite/40">/mês</span>}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function TemplatesCard() {
  const q = useTemplates()
  return (
    <Card title="Modelos de projeto" kicker="Geram tarefas com prazos relativos" padded={false}>
      <ul>
        {(q.data ?? []).map((t) => (
          <li key={t.id} className="border-b hairline px-5 py-3 last:border-0">
            <p className="text-[13px] font-medium">{t.name} <span className="text-offwhite/40">· {t.tasks.length} tarefas</span></p>
            <p className="text-[12px] text-offwhite/50">{t.description}</p>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function IntegrationsCard() {
  const q = useQuery({
    queryKey: ['integrations'],
    queryFn: async () => unwrap(await supabase.from('integrations').select('*')) as { id: string; network: keyof typeof network; status: string; client_id: string | null }[],
  })
  const nets: (keyof typeof network)[] = ['instagram', 'facebook', 'linkedin', 'tiktok']
  return (
    <Card title="Integrações" kicker="APIs oficiais · Fase 5">
      <p className="mb-4 text-[13px] text-offwhite/55">Nenhuma integração é simulada. Enquanto não houver conexão configurada, o status das publicações é controlado manualmente, e a publicação automática fica bloqueada no banco.</p>
      <ul className="grid grid-cols-2 gap-2">
        {nets.map((n) => {
          const i = q.data?.find((x) => x.network === n && !x.client_id)
          return (
            <li key={n} className="flex items-center gap-2.5 rounded-xl border border-offwhite/8 bg-ink-950 px-3 py-2.5">
              <PlugZap className="h-4 w-4 text-offwhite/35" />
              <span className="flex-1 text-[13px]">{network[n]}</span>
              <Badge tone={i?.status === 'conectada' ? 'lime' : 'muted'}>{i?.status === 'conectada' ? 'Conectada' : 'Não configurada'}</Badge>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function DemoCard() {
  const toast = useToast()
  const invalidate = useInvalidate()
  const [busy, setBusy] = useState<'seed' | 'clear' | null>(null)
  const [confirm, setConfirm] = useState(false)
  async function run(fn: 'seed_demo_data' | 'clear_demo_data') {
    setBusy(fn === 'seed_demo_data' ? 'seed' : 'clear')
    const { data, error } = await supabase.rpc(fn)
    setBusy(null); setConfirm(false)
    if (error) return toast.error(error)
    toast.success(String(data))
    invalidate(['clients', 'projects', 'tasks', 'contents', 'finance', 'activity', 'automation_runs', 'contracts', 'strategy', 'notifications'])
  }
  return (
    <div className="editorial relative overflow-hidden p-6 xl:col-span-2">
      <div aria-hidden className="z-bar absolute -right-10 top-8 h-3 w-64 bg-coral" />
      <div className="relative flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <p className="kicker flex items-center gap-2 !text-carvao/55"><Database className="h-3.5 w-3.5" />Dados demonstrativos</p>
          <h3 className="mt-1 text-xl font-semibold tracking-[-0.03em]">Explore a plataforma com empresas fictícias</h3>
          <p className="mt-2 text-[13px] text-carvao/70">Carrega 3 clientes identificados como “DEMO”, projetos, tarefas, conteúdos e lançamentos financeiros. Nenhuma métrica de performance é gerada. Tudo pode ser apagado depois, sem afetar dados reais.</p>
        </div>
        <div className="flex shrink-0 gap-2">
          <Button variant="light" className="!bg-carvao !text-offwhite" loading={busy === 'seed'} onClick={() => run('seed_demo_data')}>Carregar dados demo</Button>
          <Button variant="danger" icon={<Trash2 className="h-4 w-4" />} loading={busy === 'clear'} onClick={() => setConfirm(true)}>Apagar</Button>
        </div>
      </div>
      <ConfirmDialog open={confirm} onClose={() => setConfirm(false)} danger title="Apagar dados demonstrativos?" confirmLabel="Apagar dados demo"
        description="Todos os clientes marcados como demonstrativos e seus projetos, tarefas, conteúdos e lançamentos serão excluídos. Dados reais não são afetados."
        loading={busy === 'clear'} onConfirm={() => run('clear_demo_data')} />
    </div>
  )
}
