import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { CheckCircle2, AlertTriangle, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { errorMessage } from '@/lib/supabase'

type Toast = { id: number; kind: 'success' | 'error'; text: string }
type Ctx = { success: (t: string) => void; error: (e: unknown) => void }
const ToastCtx = createContext<Ctx | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Toast[]>([])
  const push = useCallback((kind: Toast['kind'], text: string) => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x, { id, kind, text }])
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), kind === 'error' ? 6000 : 3200)
  }, [])
  const value: Ctx = {
    success: (t) => push('success', t),
    error: (e) => push('error', typeof e === 'string' ? e : errorMessage(e)),
  }
  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={cn('pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 text-[13px] shadow-xl animate-slide-in',
            t.kind === 'success' ? 'border-lime/30 bg-ink-800' : 'border-coral/40 bg-ink-800')}>
            {t.kind === 'success' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-lime" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-coral" />}
            <span className="flex-1">{t.text}</span>
            <button onClick={() => setItems((x) => x.filter((i) => i.id !== t.id))} aria-label="Fechar" className="text-offwhite/40 hover:text-offwhite"><X className="h-3.5 w-3.5" /></button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast() {
  const c = useContext(ToastCtx)
  if (!c) throw new Error('useToast fora do ToastProvider')
  return c
}
