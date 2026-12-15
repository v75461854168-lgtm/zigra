import { useRef, useState } from 'react'
import { Download, FileText, Image as ImageIcon, Paperclip, Trash2, Film } from 'lucide-react'
import { Button, Spinner } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useFiles, useInvalidate } from '@/hooks/data'
import { supabase } from '@/lib/supabase'
import type { AssetCategory, FileRow } from '@/lib/types'
import { fromNow } from '@/lib/format'
import { useAuth } from '@/features/auth/AuthProvider'

const MAX = 100 * 1024 * 1024

export function fileIcon(mime: string | null) {
  if (mime?.startsWith('image/')) return <ImageIcon className="h-4 w-4" />
  if (mime?.startsWith('video/')) return <Film className="h-4 w-4" />
  return <FileText className="h-4 w-4" />
}
export const fileSize = (b: number | null) => (b == null ? '' : b > 1e6 ? `${(b / 1e6).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1e3))} KB`)

function guessCategory(mime: string): AssetCategory {
  if (mime.startsWith('image/')) return 'criativo'
  if (mime.startsWith('video/')) return 'video'
  return 'documento'
}

export async function openFile(f: FileRow, download = false) {
  const { data, error } = await supabase.storage.from('assets').createSignedUrl(f.storage_path, 300, download ? { download: f.name } : undefined)
  if (error) throw error
  window.open(data.signedUrl, '_blank', 'noopener')
}

/** Upload para o bucket privado "assets" + registro em public.files. */
export function Attachments({ clientId, projectId, taskId }: { clientId: string | null; projectId?: string | null; taskId?: string | null }) {
  const { profile, isManager } = useAuth()
  const q = useFiles(taskId ? { taskId } : projectId ? { projectId } : { clientId: clientId ?? undefined })
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const invalidate = useInvalidate()

  async function upload(files: FileList | null) {
    if (!files?.length) return
    setBusy(true)
    try {
      for (const file of Array.from(files)) {
        if (file.size > MAX) { toast.error(`${file.name}: limite de 100 MB.`); continue }
        const safe = file.name.normalize('NFD').replace(/[^\w.-]+/g, '-')
        const path = `${clientId ?? 'agencia'}/${crypto.randomUUID()}-${safe}`
        const up = await supabase.storage.from('assets').upload(path, file, { contentType: file.type })
        if (up.error) throw up.error
        const { error } = await supabase.from('files').insert({
          client_id: clientId, project_id: projectId ?? null, task_id: taskId ?? null, name: file.name,
          storage_path: path, mime_type: file.type || null, size_bytes: file.size,
          category: guessCategory(file.type), uploaded_by: profile?.id, visible_to_client: false,
        })
        if (error) { await supabase.storage.from('assets').remove([path]); throw error }
      }
      toast.success('Arquivo anexado.')
      invalidate(['files'])
    } catch (e) { toast.error(e) } finally { setBusy(false); if (input.current) input.current.value = '' }
  }

  async function remove(f: FileRow) {
    const { error } = await supabase.from('files').delete().eq('id', f.id)
    if (error) return toast.error(error)
    await supabase.storage.from('assets').remove([f.storage_path])
    invalidate(['files'])
  }

  return (
    <div className="flex flex-col gap-2">
      {q.isLoading ? <Spinner /> : (q.data ?? []).map((f) => (
        <div key={f.id} className="group flex items-center gap-3 rounded-xl border border-offwhite/8 bg-ink-850 px-3 py-2">
          <span className="text-offwhite/50">{fileIcon(f.mime_type)}</span>
          <button className="min-w-0 flex-1 truncate text-left text-[13px] hover:text-lime" onClick={() => openFile(f).catch(toast.error)}>{f.name}</button>
          <span className="hidden text-[11px] text-offwhite/35 sm:inline">{fileSize(f.size_bytes)} · {fromNow(f.created_at)}</span>
          <button onClick={() => openFile(f, true).catch(toast.error)} aria-label="Baixar" className="text-offwhite/40 hover:text-offwhite"><Download className="h-3.5 w-3.5" /></button>
          {(isManager || f.uploaded_by === profile?.id) && (
            <button onClick={() => remove(f)} aria-label="Excluir arquivo" className="text-offwhite/30 hover:text-coral"><Trash2 className="h-3.5 w-3.5" /></button>
          )}
        </div>
      ))}
      <input ref={input} type="file" multiple hidden onChange={(e) => upload(e.target.files)} />
      <Button variant="secondary" size="sm" className="self-start" loading={busy} icon={<Paperclip className="h-3.5 w-3.5" />} onClick={() => input.current?.click()}>
        Anexar arquivo
      </Button>
    </div>
  )
}
