import { Avatar, EmptyState, Spinner } from '@/components/ui'
import { useActivity, useTeam } from '@/hooks/data'
import { fromNow } from '@/lib/format'
import { approvalStatus, stageLabel, taskStatusLabel } from '@/lib/labels'
import { History } from 'lucide-react'

const entityName: Record<string, string> = {
  clients: 'cliente', projects: 'projeto', tasks: 'tarefa', contents: 'conteúdo', creative_pieces: 'peça',
  campaigns: 'campanha', contracts: 'contrato', approvals: 'conteúdo',
}
const actionName: Record<string, string> = {
  criou: 'criou', atualizou: 'atualizou', excluiu: 'excluiu', moveu: 'moveu', concluiu: 'concluiu',
  aprovado: 'aprovou', alteracao_solicitada: 'pediu alteração em', reprovado: 'reprovou',
}
function valueLabel(v: unknown) {
  const s = String(v ?? '')
  return (stageLabel as Record<string, string>)[s] ?? (taskStatusLabel as Record<string, string>)[s]
    ?? (approvalStatus as Record<string, { label: string }>)[s]?.label ?? s
}

export function ActivityFeed({ clientId, entityId, limit = 20 }: { clientId?: string; entityId?: string; limit?: number }) {
  const q = useActivity({ clientId, entityId, limit })
  const team = useTeam()
  const names = new Map((team.data ?? []).map((p) => [p.id, p.full_name ?? p.email]))
  if (q.isLoading) return <Spinner />
  if (!q.data?.length) return <EmptyState compact icon={<History className="h-4 w-4" />} title="Sem atividades registradas" />
  return (
    <ol className="relative flex flex-col">
      {q.data.map((a) => {
        const d = a.details as { de?: string; para?: string; comentario?: string }
        return (
          <li key={a.id} className="flex gap-3 border-b hairline py-2.5 last:border-0">
            <Avatar name={a.actor_id ? names.get(a.actor_id) : 'Sistema'} size={24} tone={a.actor_id ? 'neutral' : 'roxo'} />
            <div className="min-w-0 flex-1 text-[13px] leading-snug">
              <span className="font-semibold">{a.actor_id ? names.get(a.actor_id) ?? 'Usuário' : 'Automação'}</span>{' '}
              <span className="text-offwhite/60">{actionName[a.action] ?? a.action} {entityName[a.entity_type] ?? a.entity_type}</span>{' '}
              <span className="font-medium">{a.entity_label}</span>
              {d.de && d.para && <span className="text-offwhite/50"> · {valueLabel(d.de)} → <span className="text-lime">{valueLabel(d.para)}</span></span>}
              {d.comentario && <p className="mt-0.5 text-offwhite/50">“{d.comentario}”</p>}
              <div className="mt-0.5 text-[11px] text-offwhite/35">{fromNow(a.created_at)}</div>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
