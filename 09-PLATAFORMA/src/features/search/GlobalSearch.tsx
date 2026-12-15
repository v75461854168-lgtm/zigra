import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { FolderKanban, ListChecks, Search, Users } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { cn } from '@/lib/cn'
import { useCreate } from '@/features/create/CreateProvider'

type Hit = { type: 'cliente' | 'projeto' | 'tarefa'; id: string; title: string; sub?: string }

function useDebounced<T>(v: T, ms = 220) {
  const [d, setD] = useState(v)
  useEffect(() => { const t = setTimeout(() => setD(v), ms); return () => clearTimeout(t) }, [v, ms])
  return d
}

export function GlobalSearch() {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const term = useDebounced(q.trim())
  const ref = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { openTask } = useCreate()

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ref.current?.focus(); setOpen(true) }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const res = useQuery({
    queryKey: ['search', term],
    enabled: term.length >= 2,
    queryFn: async (): Promise<Hit[]> => {
      const like = `%${term.replace(/[%_,()]/g, ' ')}%`
      const [c, p, t] = await Promise.all([
        supabase.from('clients').select('id, company_name, trade_name, segment').or(`company_name.ilike.${like},trade_name.ilike.${like},cnpj.ilike.${like}`).limit(5),
        supabase.from('projects').select('id, name, client:clients(trade_name, company_name)').ilike('name', like).limit(5),
        supabase.from('tasks').select('id, title, project:projects(name)').ilike('title', like).limit(6),
      ])
      const hits: Hit[] = []
      for (const r of c.data ?? []) hits.push({ type: 'cliente', id: r.id, title: r.trade_name || r.company_name, sub: r.segment ?? undefined })
      for (const r of (p.data ?? []) as unknown as { id: string; name: string; client: { trade_name: string | null; company_name: string } | null }[])
        hits.push({ type: 'projeto', id: r.id, title: r.name, sub: r.client ? r.client.trade_name || r.client.company_name : undefined })
      for (const r of (t.data ?? []) as unknown as { id: string; title: string; project: { name: string } | null }[])
        hits.push({ type: 'tarefa', id: r.id, title: r.title, sub: r.project?.name })
      return hits
    },
  })
  const hits = useMemo(() => (term.length >= 2 ? res.data ?? [] : []), [res.data, term])
  useEffect(() => setActive(0), [term])

  function go(h: Hit) {
    setOpen(false); setQ('')
    if (h.type === 'cliente') navigate(`/clientes/${h.id}`)
    else if (h.type === 'projeto') navigate(`/projetos/${h.id}`)
    else openTask(h.id)
  }

  const icon = { cliente: <Users className="h-4 w-4" />, projeto: <FolderKanban className="h-4 w-4" />, tarefa: <ListChecks className="h-4 w-4" /> }

  return (
    <div className="relative w-full max-w-md">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-offwhite/40" />
      <input ref={ref} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true) }} onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, hits.length - 1)) }
          if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
          if (e.key === 'Enter' && hits[active]) go(hits[active])
          if (e.key === 'Escape') { setOpen(false); ref.current?.blur() }
        }}
        placeholder="Buscar clientes, projetos, tarefas…" aria-label="Busca global"
        className="h-10 w-full rounded-full border border-offwhite/10 bg-ink-950 pl-10 pr-14 text-[13px] placeholder:text-offwhite/35 focus:border-lime/60 focus:outline-none" />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-md border border-offwhite/15 px-1.5 text-[10px] text-offwhite/40 sm:block">Ctrl K</kbd>
      {open && term.length >= 2 && (
        <div className="absolute left-0 right-0 top-12 z-30 overflow-hidden rounded-2xl border border-offwhite/12 bg-ink-800 shadow-2xl animate-pop">
          {res.isLoading ? <p className="px-4 py-3 text-[13px] text-offwhite/50">Buscando…</p>
            : hits.length === 0 ? <p className="px-4 py-3 text-[13px] text-offwhite/50">Nada encontrado para “{term}”.</p>
            : <ul className="max-h-[60vh] overflow-y-auto py-1">
                {hits.map((h, i) => (
                  <li key={h.type + h.id}>
                    <button onMouseDown={(e) => e.preventDefault()} onClick={() => go(h)} onMouseEnter={() => setActive(i)}
                      className={cn('flex w-full items-center gap-3 px-4 py-2 text-left', i === active && 'bg-offwhite/6')}>
                      <span className="text-offwhite/45">{icon[h.type]}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px]">{h.title}</span>
                        {h.sub && <span className="block truncate text-[11px] text-offwhite/40">{h.sub}</span>}
                      </span>
                      <span className="kicker text-[9px]">{h.type}</span>
                    </button>
                  </li>
                ))}
              </ul>}
        </div>
      )}
    </div>
  )
}
