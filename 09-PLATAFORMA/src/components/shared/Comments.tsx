import { useState } from 'react'
import { Send, Trash2 } from 'lucide-react'
import { Avatar, Button, Spinner, Textarea } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useComments, useRemove, useSave, useTeam } from '@/hooks/data'
import { fromNow } from '@/lib/format'
import type { CommentRow } from '@/lib/types'
import { useAuth } from '@/features/auth/AuthProvider'

export function Comments({ entityType, entityId, clientId, allowClientVisible = false }: {
  entityType: CommentRow['entity_type']; entityId: string; clientId: string | null; allowClientVisible?: boolean
}) {
  const { profile, isManager } = useAuth()
  const q = useComments(entityType, entityId)
  const team = useTeam()
  const save = useSave<Partial<CommentRow>>('comments')
  const remove = useRemove('comments')
  const toast = useToast()
  const [body, setBody] = useState('')
  const [visible, setVisible] = useState(false)
  const names = new Map((team.data ?? []).map((p) => [p.id, p.full_name ?? p.email]))

  async function send() {
    if (!body.trim() || !profile) return
    try {
      await save.mutateAsync({ entity_type: entityType, entity_id: entityId, client_id: clientId, body: body.trim(), internal: !visible, author_id: profile.id })
      setBody('')
    } catch (e) { toast.error(e) }
  }

  return (
    <div className="flex flex-col gap-3">
      {q.isLoading ? <Spinner /> : (q.data ?? []).length === 0 ? (
        <p className="text-[13px] text-offwhite/40">Nenhum comentário ainda.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {q.data!.map((c) => (
            <li key={c.id} className="group flex gap-3">
              <Avatar name={names.get(c.author_id)} size={28} />
              <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-ink-800 px-3.5 py-2.5">
                <div className="mb-0.5 flex items-center gap-2 text-[12px]">
                  <span className="font-semibold">{names.get(c.author_id) ?? 'Usuário'}</span>
                  <span className="text-offwhite/40">{fromNow(c.created_at)}</span>
                  {!c.internal && <span className="rounded-full bg-roxo/25 px-1.5 text-[10px] text-offwhite/80">visível ao cliente</span>}
                  {(c.author_id === profile?.id || isManager) && (
                    <button onClick={() => remove.mutate(c.id, { onError: toast.error })} aria-label="Excluir comentário"
                      className="ml-auto text-offwhite/30 opacity-0 transition-opacity hover:text-coral group-hover:opacity-100">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-offwhite/85">{c.body}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="rounded-2xl border border-offwhite/10 bg-ink-950 p-2">
        <Textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Escreva um comentário…"
          className="min-h-[60px] border-0 bg-transparent px-1.5 focus:border-0"
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send() }} />
        <div className="flex items-center justify-between gap-2 px-1">
          {allowClientVisible && clientId ? (
            <label className="flex items-center gap-2 text-[12px] text-offwhite/55">
              <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} className="accent-[#6655F5]" />
              Visível ao cliente
            </label>
          ) : <span className="text-[11px] text-offwhite/35">Comentário interno · Ctrl+Enter envia</span>}
          <Button size="sm" onClick={send} loading={save.isPending} disabled={!body.trim()} icon={<Send className="h-3.5 w-3.5" />}>Enviar</Button>
        </div>
      </div>
    </div>
  )
}
