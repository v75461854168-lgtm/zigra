import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { LogOut } from 'lucide-react'
import { Badge, Button, Card, EmptyState, Field, PageLoader, Progress, Textarea } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useClient, useContents, useContracts, useInvalidate, useProjects } from '@/hooks/data'
import { supabase, unwrap } from '@/lib/supabase'
import { approvalStatus, contentFormat, network, stageLabel } from '@/lib/labels'
import { clientName, date, dateTime } from '@/lib/format'
import type { Content } from '@/lib/types'
import { useAuth } from '@/features/auth/AuthProvider'
import { cn } from '@/lib/cn'

/** Portal do cliente: interface simplificada; o RLS garante que só os dados do próprio cliente chegam aqui. */
export function PortalPage() {
  const { profile, signOut } = useAuth()
  const client = useClient(profile?.client_id ?? undefined)
  const projects = useProjects(profile?.client_id ?? undefined)
  const contents = useContents(profile?.client_id ?? undefined)
  const contracts = useContracts(profile?.client_id ?? undefined)
  if (client.isLoading) return <PageLoader />
  const c = client.data
  const waiting = (contents.data ?? []).filter((x) => x.approval_status === 'aguardando_cliente')
  const decided = (contents.data ?? []).filter((x) => x.approval_status !== 'aguardando_cliente')

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-offwhite/8 bg-carvao/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-5">
          <img src="/zigra-horizontal-cor-fundo-escuro.svg" alt="ZIGRA" className="-ml-3 h-12" />
          <span className="hidden text-[12px] text-offwhite/45 sm:inline">Portal do cliente</span>
          <Button variant="ghost" size="sm" className="ml-auto" onClick={signOut} icon={<LogOut className="h-3.5 w-3.5" />}>Sair</Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">
        <section className="relative mb-8 overflow-hidden">
          <div aria-hidden className="z-bar absolute -right-10 top-6 h-4 w-64" style={{ background: c?.color ?? '#B7F34A' }} />
          <p className="kicker">Olá, {profile?.full_name?.split(' ')[0]}</p>
          <h1 className="mt-2 text-[36px] font-semibold leading-none tracking-[-0.045em]">{clientName(c)}</h1>
          <p className="mt-3 text-[14px] text-offwhite/55">{waiting.length ? `${waiting.length} conteúdo${waiting.length > 1 ? 's' : ''} aguardando sua aprovação.` : 'Nenhum conteúdo aguardando aprovação.'}</p>
        </section>

        <h2 className="mb-3 text-xl font-semibold tracking-[-0.03em]">Aguardando aprovação</h2>
        {waiting.length === 0 ? <div className="surface mb-8"><EmptyState compact title="Tudo aprovado por aqui" /></div> : (
          <div className="mb-8 flex flex-col gap-3">{waiting.map((x) => <ApprovalCard key={x.id} content={x} />)}</div>
        )}

        <div className="grid gap-4 md:grid-cols-2">
          <Card title="Projetos" kicker="Entregas">
            {(projects.data ?? []).length === 0 ? <EmptyState compact title="Nenhum projeto" /> : (
              <ul className="flex flex-col gap-4">
                {projects.data!.map((p) => (
                  <li key={p.id}>
                    <div className="mb-1 flex justify-between gap-3 text-[13px]"><span className="font-medium">{p.name}</span><span className="text-offwhite/50">{stageLabel[p.stage]}</span></div>
                    <Progress value={p.progress} />
                    <p className="mt-1 text-[11px] text-offwhite/40">{p.progress}% · prazo {date(p.due_date)}</p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
          <Card title="Contrato" kicker="Informações contratuais">
            <p className="text-[13px] text-offwhite/70">Plano: <b className="text-offwhite">{c?.plan ?? '—'}</b></p>
            <p className="mt-1 text-[13px] text-offwhite/70">Vigência: {date(c?.contract_start)} → {date(c?.contract_end)}</p>
            {(contracts.data ?? []).map((k) => <p key={k.id} className="mt-2 text-[12px] text-offwhite/50">{k.title}</p>)}
          </Card>
          <Card title="Histórico de decisões" kicker="Calendário editorial" className="md:col-span-2" padded={false}>
            {decided.length === 0 ? <EmptyState compact title="Sem decisões registradas" /> : (
              <ul>{decided.map((x) => (
                <li key={x.id} className="flex items-center gap-3 border-b hairline px-5 py-3 last:border-0">
                  <Badge tone={approvalStatus[x.approval_status].tone}>{approvalStatus[x.approval_status].label}</Badge>
                  <span className="flex-1 text-[13px]">{x.theme}</span>
                  <span className="text-[12px] text-offwhite/45">{x.scheduled_at ? dateTime(x.scheduled_at) : ''}</span>
                </li>
              ))}</ul>
            )}
          </Card>
        </div>
      </main>
    </div>
  )
}

function ApprovalCard({ content: x }: { content: Content }) {
  const toast = useToast()
  const invalidate = useInvalidate()
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const preview = useQuery({
    queryKey: ['preview', x.file_id],
    enabled: !!x.file_id,
    queryFn: async () => {
      const f = unwrap(await supabase.from('files').select('storage_path, mime_type').eq('id', x.file_id!).single()) as { storage_path: string; mime_type: string | null }
      const { data } = await supabase.storage.from('assets').createSignedUrl(f.storage_path, 600)
      return { url: data?.signedUrl, mime: f.mime_type }
    },
  })
  async function decide(decision: 'aprovado' | 'alteracao_solicitada' | 'reprovado') {
    if (decision !== 'aprovado' && !comment.trim()) return toast.error('Explique o que precisa mudar no comentário.')
    setBusy(decision)
    const { error } = await supabase.from('approvals').insert({ content_id: x.id, decision, comment: comment.trim() || null, version: x.version, client_id: x.client_id, decided_by: (await supabase.auth.getUser()).data.user?.id })
    setBusy(null)
    if (error) return toast.error(error)
    toast.success(decision === 'aprovado' ? 'Conteúdo aprovado.' : decision === 'reprovado' ? 'Conteúdo reprovado.' : 'Alteração solicitada à equipe.')
    invalidate(['contents', 'approvals'])
  }
  return (
    <article className="surface grid overflow-hidden md:grid-cols-[260px_1fr]">
      <div className={cn('grid min-h-[200px] place-items-center bg-ink-950', !preview.data?.url && 'text-offwhite/30')}>
        {preview.data?.url ? (preview.data.mime?.startsWith('video/') ? <video src={preview.data.url} controls className="h-full w-full object-cover" /> : <img src={preview.data.url} alt={x.theme} className="h-full w-full object-cover" />)
          : <span className="text-[12px]">Sem arquivo anexado</span>}
      </div>
      <div className="p-5">
        <p className="kicker">{network[x.network]} · {contentFormat[x.format]} · versão {x.version}</p>
        <h3 className="mt-1 text-lg font-semibold">{x.theme}</h3>
        {x.scheduled_at && <p className="text-[12px] text-offwhite/50">Previsto para {dateTime(x.scheduled_at)}</p>}
        {x.caption && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-ink-950 p-3 text-[13px] text-offwhite/80">{x.caption}</p>}
        {x.hashtags && <p className="mt-2 text-[12px] text-[#a59cff]">{x.hashtags}</p>}
        <Field label="Comentário" className="mt-4"><Textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Obrigatório para solicitar alteração ou reprovar." className="min-h-[64px]" /></Field>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => decide('aprovado')} loading={busy === 'aprovado'}>Aprovar</Button>
          <Button variant="secondary" onClick={() => decide('alteracao_solicitada')} loading={busy === 'alteracao_solicitada'}>Solicitar alteração</Button>
          <Button variant="ghost" className="text-coral hover:text-coral" onClick={() => decide('reprovado')} loading={busy === 'reprovado'}>Reprovar</Button>
        </div>
      </div>
    </article>
  )
}
