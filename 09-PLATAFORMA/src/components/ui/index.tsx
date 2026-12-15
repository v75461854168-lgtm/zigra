import {
  forwardRef, useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes,
  type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react'
import { createPortal } from 'react-dom'
import { Loader2, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { Tone } from '@/lib/labels'
import { initials } from '@/lib/format'

/* ------------------------------------------------------------------ Button */
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'light'
interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: 'sm' | 'md' | 'icon'
  loading?: boolean
  icon?: ReactNode
}
const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-lime text-carvao hover:bg-[#c6f86b] font-semibold',
  secondary: 'border border-offwhite/15 text-offwhite hover:border-offwhite/35 hover:bg-offwhite/5',
  ghost: 'text-offwhite/70 hover:text-offwhite hover:bg-offwhite/6',
  danger: 'bg-coral text-carvao hover:brightness-105 font-semibold',
  light: 'bg-offwhite text-carvao hover:bg-white font-semibold',
}
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading, icon, className, children, disabled, type = 'button', ...rest }, ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 rounded-full transition-all duration-150 ease-[var(--ease-zigra)]',
        'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45',
        size === 'sm' && 'h-8 px-3 text-[13px]',
        size === 'md' && 'h-10 px-4.5 text-sm',
        size === 'icon' && 'h-9 w-9',
        buttonVariants[variant],
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  )
})

/* ------------------------------------------------------------------- Badge */
const toneClasses: Record<Tone, string> = {
  lime: 'bg-lime/14 text-lime border-lime/25',
  roxo: 'bg-roxo/18 text-[#a59cff] border-roxo/35',
  coral: 'bg-coral/14 text-coral border-coral/30',
  neutral: 'bg-offwhite/8 text-offwhite/85 border-offwhite/15',
  muted: 'bg-transparent text-offwhite/50 border-offwhite/12',
  inverse: 'bg-carvao/8 text-carvao border-carvao/15',
}
export function Badge({ tone = 'neutral', children, className, dot }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium leading-4', toneClasses[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

/* ------------------------------------------------------------ Form fields */
export function Field({ label, error, hint, children, className, required }: {
  label: string; error?: string; hint?: string; children: ReactNode; className?: string; required?: boolean
}) {
  return (
    <label className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-[12px] font-medium text-offwhite/70">
        {label}{required && <span className="text-lime"> *</span>}
      </span>
      {children}
      {error ? <span className="text-[12px] text-coral">{error}</span> : hint ? <span className="text-[12px] text-offwhite/40">{hint}</span> : null}
    </label>
  )
}
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input({ className, ...p }, ref) {
  return <input ref={ref} className={cn('field-input', className)} {...p} />
})
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea({ className, ...p }, ref) {
  return <textarea ref={ref} className={cn('field-input min-h-[88px] resize-y leading-relaxed', className)} {...p} />
})
export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select({ className, children, ...p }, ref) {
  return (
    <select ref={ref} className={cn('field-input appearance-none bg-[length:16px] bg-[right_12px_center] bg-no-repeat pr-9', className)}
      style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23F5F2EB' stroke-opacity='.5' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
      {...p}>
      {children}
    </select>
  )
})

/* ------------------------------------------------------------------- Card */
export function Card({ children, className, title, kicker, action, padded = true }: {
  children: ReactNode; className?: string; title?: ReactNode; kicker?: string; action?: ReactNode; padded?: boolean
}) {
  return (
    <section className={cn('surface animate-fade-up', className)}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 border-b hairline px-5 py-4">
          <div className="min-w-0">
            {kicker && <p className="kicker mb-1">{kicker}</p>}
            {title && <h3 className="truncate text-[15px] font-semibold">{title}</h3>}
          </div>
          {action}
        </header>
      )}
      <div className={cn(padded && 'p-5')}>{children}</div>
    </section>
  )
}

/* ------------------------------------------------------------- EmptyState */
export function EmptyState({ title, description, action, icon, compact }: {
  title: string; description?: string; action?: ReactNode; icon?: ReactNode; compact?: boolean
}) {
  return (
    <div className={cn('relative flex flex-col items-center justify-center overflow-hidden text-center', compact ? 'py-8' : 'py-16')}>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60">
        <div className="z-bar absolute left-1/2 top-1/2 h-[3px] w-40 -translate-x-1/2 -translate-y-6 bg-offwhite/8" />
      </div>
      {icon && <div className="relative mb-3 grid h-11 w-11 place-items-center rounded-full border border-offwhite/12 text-offwhite/60">{icon}</div>}
      <p className="relative font-display text-[15px] font-semibold">{title}</p>
      {description && <p className="relative mt-1 max-w-sm text-[13px] text-offwhite/50">{description}</p>}
      {action && <div className="relative mt-4">{action}</div>}
    </div>
  )
}

/* ----------------------------------------------------------- Misc atoms */
export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('h-5 w-5 animate-spin text-offwhite/50', className)} />
}

export function PageLoader() {
  return <div className="grid min-h-[40vh] place-items-center"><Spinner /></div>
}

export function Avatar({ name, size = 28, className, tone = 'neutral' }: { name?: string | null; size?: number; className?: string; tone?: 'neutral' | 'lime' | 'roxo' }) {
  return (
    <span
      title={name ?? undefined}
      style={{ width: size, height: size, fontSize: size * 0.38 }}
      className={cn(
        'inline-grid shrink-0 place-items-center rounded-full font-display font-semibold ring-2 ring-carvao',
        tone === 'neutral' && 'bg-ink-600 text-offwhite',
        tone === 'lime' && 'bg-lime text-carvao',
        tone === 'roxo' && 'bg-roxo text-offwhite',
        className,
      )}
    >
      {initials(name)}
    </span>
  )
}

export function Progress({ value, tone = 'lime', className }: { value: number; tone?: 'lime' | 'roxo' | 'coral'; className?: string }) {
  const v = Math.max(0, Math.min(100, value))
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-offwhite/10', className)} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full transition-[width] duration-500 ease-[var(--ease-zigra)]',
        tone === 'lime' && 'bg-lime', tone === 'roxo' && 'bg-roxo', tone === 'coral' && 'bg-coral')} style={{ width: `${v}%` }} />
    </div>
  )
}

export function Segmented<T extends string>({ value, onChange, options, className }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: ReactNode }[]; className?: string
}) {
  return (
    <div className={cn('inline-flex rounded-full border border-offwhite/12 bg-ink-950 p-1', className)} role="tablist">
      {options.map((o) => (
        <button key={o.value} type="button" role="tab" aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn('inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[13px] transition-colors',
            value === o.value ? 'bg-offwhite text-carvao font-semibold' : 'text-offwhite/60 hover:text-offwhite')}>
          {o.icon}{o.label}
        </button>
      ))}
    </div>
  )
}

export function Tabs<T extends string>({ value, onChange, tabs }: {
  value: T; onChange: (v: T) => void; tabs: { value: T; label: string; count?: number }[]
}) {
  return (
    <nav className="-mx-1 flex gap-1 overflow-x-auto border-b hairline px-1" role="tablist">
      {tabs.map((t) => (
        <button key={t.value} type="button" role="tab" aria-selected={value === t.value} onClick={() => onChange(t.value)}
          className={cn('relative shrink-0 px-3 pb-3 pt-1 text-[13px] transition-colors',
            value === t.value ? 'font-semibold text-offwhite' : 'text-offwhite/50 hover:text-offwhite/80')}>
          {t.label}
          {t.count != null && <span className="ml-1.5 text-offwhite/40">{t.count}</span>}
          {value === t.value && <span className="absolute inset-x-2 -bottom-px h-[2px] bg-lime" />}
        </button>
      ))}
    </nav>
  )
}

/* ------------------------------------------------------ Page header (editorial) */
export function PageHeader({ kicker, title, description, actions, children }: {
  kicker?: string; title: ReactNode; description?: ReactNode; actions?: ReactNode; children?: ReactNode
}) {
  return (
    <header className="relative mb-6 animate-fade-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          {kicker && (
            <p className="kicker mb-2 flex items-center gap-2">
              <span aria-hidden className="z-bar inline-block h-[3px] w-5 bg-lime" />{kicker}
            </p>
          )}
          <h1 className="text-[28px] font-semibold leading-[1.05] tracking-[-0.035em] md:text-[34px]">{title}</h1>
          {description && <p className="mt-2 max-w-2xl text-[14px] text-offwhite/55">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  )
}

/* ----------------------------------------------------------------- Modal */
function useEscape(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = prev }
  }, [open, onClose])
}

export function Modal({ open, onClose, title, kicker, children, footer, width = 'max-w-xl' }: {
  open: boolean; onClose: () => void; title: string; kicker?: string; children: ReactNode; footer?: ReactNode; width?: string
}) {
  useEscape(open, onClose)
  const titleId = useId()
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6" role="dialog" aria-modal aria-labelledby={titleId}>
      <div className="absolute inset-0 bg-ink-950/75 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cn('relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-offwhite/12 bg-ink-850 shadow-2xl animate-pop sm:rounded-3xl', width)}>
        <div aria-hidden className="z-bar pointer-events-none absolute -right-10 top-6 h-[3px] w-40 bg-lime/70" />
        <header className="flex items-start justify-between gap-4 px-6 pb-4 pt-6">
          <div>
            {kicker && <p className="kicker mb-1">{kicker}</p>}
            <h2 id={titleId} className="text-xl font-semibold tracking-[-0.03em]">{title}</h2>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Fechar"><X className="h-4 w-4" /></Button>
        </header>
        <div className="flex-1 overflow-y-auto px-6 pb-6">{children}</div>
        {footer && <footer className="flex justify-end gap-2 border-t hairline bg-ink-900/60 px-6 py-4">{footer}</footer>}
      </div>
    </div>,
    document.body,
  )
}

export function Drawer({ open, onClose, children, width = 'max-w-2xl', label }: {
  open: boolean; onClose: () => void; children: ReactNode; width?: string; label: string
}) {
  useEscape(open, onClose)
  if (!open) return null
  return createPortal(
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal aria-label={label}>
      <div className="absolute inset-0 bg-ink-950/60" onClick={onClose} />
      <aside className={cn('relative flex h-full w-full flex-col overflow-hidden border-l border-offwhite/12 bg-ink-900 shadow-2xl animate-slide-in', width)}>
        {children}
      </aside>
    </div>,
    document.body,
  )
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirmar', danger, loading }: {
  open: boolean; onClose: () => void; onConfirm: () => void; title: string; description: ReactNode
  confirmLabel?: string; danger?: boolean; loading?: boolean
}) {
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => { if (open) setTimeout(() => ref.current?.focus(), 30) }, [open])
  return (
    <Modal open={open} onClose={onClose} title={title} width="max-w-md"
      footer={<>
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button ref={ref} variant={danger ? 'danger' : 'primary'} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
      </>}>
      <div className="text-[14px] leading-relaxed text-offwhite/70">{description}</div>
    </Modal>
  )
}

/* ------------------------------------------------------------------- KPI */
export function Kpi({ label, value, hint, tone = 'neutral', icon, onClick }: {
  label: string; value: ReactNode; hint?: ReactNode; tone?: 'neutral' | 'lime' | 'roxo' | 'coral'; icon?: ReactNode; onClick?: () => void
}) {
  const Comp = onClick ? 'button' : 'div'
  return (
    <Comp onClick={onClick}
      className={cn('surface group relative flex min-h-[118px] flex-col justify-between overflow-hidden p-4 text-left transition-colors animate-fade-up',
        onClick && 'surface-hover cursor-pointer')}>
      <span aria-hidden className={cn('z-bar absolute -right-4 top-5 h-[3px] w-14 transition-all duration-300 group-hover:w-20',
        tone === 'lime' && 'bg-lime', tone === 'roxo' && 'bg-roxo', tone === 'coral' && 'bg-coral', tone === 'neutral' && 'bg-offwhite/20')} />
      <div className="flex items-center gap-2 text-[12px] text-offwhite/55">{icon}{label}</div>
      <div>
        <div className="font-display text-[28px] font-semibold leading-none tracking-[-0.04em]">{value}</div>
        {hint && <div className="mt-1.5 text-[12px] text-offwhite/45">{hint}</div>}
      </div>
    </Comp>
  )
}

/* ----------------------------------------------------------- Definition list */
export function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[130px_1fr] gap-3 border-b hairline py-2.5 text-[13px] last:border-0">
      <dt className="text-offwhite/45">{label}</dt>
      <dd className="min-w-0 break-words">{children ?? '—'}</dd>
    </div>
  )
}
