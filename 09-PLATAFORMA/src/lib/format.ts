import { differenceInCalendarDays, format, formatDistanceToNow, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const brlCompact = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', notation: 'compact', maximumFractionDigits: 1 })
const num = new Intl.NumberFormat('pt-BR')

export const money = (v: number | null | undefined) => (v == null ? '—' : brl.format(Number(v)))
export const moneyCompact = (v: number | null | undefined) => (v == null ? '—' : brlCompact.format(Number(v)))
export const number = (v: number | null | undefined) => (v == null ? '—' : num.format(Number(v)))
export const percent = (v: number | null | undefined, digits = 0) =>
  v == null || !Number.isFinite(v) ? '—' : `${(v * 100).toFixed(digits).replace('.', ',')}%`

/** Datas do banco vêm como 'YYYY-MM-DD' (date) ou ISO (timestamptz). */
export const toDate = (d: string) => (d.length === 10 ? parseISO(d + 'T12:00:00') : parseISO(d))
export const date = (d: string | null | undefined, pattern = 'dd/MM/yyyy') => (d ? format(toDate(d), pattern, { locale: ptBR }) : '—')
export const shortDate = (d: string | null | undefined) => date(d, "dd MMM")
export const dateTime = (d: string | null | undefined) => date(d, "dd/MM/yyyy 'às' HH:mm")
export const fromNow = (d: string) => formatDistanceToNow(toDate(d), { addSuffix: true, locale: ptBR })
export const daysUntil = (d: string) => differenceInCalendarDays(toDate(d), new Date())
export const todayISO = () => format(new Date(), 'yyyy-MM-dd')

export function dueLabel(d: string | null | undefined, done = false): { text: string; tone: 'coral' | 'roxo' | 'muted' } | null {
  if (!d) return null
  const n = daysUntil(d)
  if (done) return { text: shortDate(d), tone: 'muted' }
  if (n < 0) return { text: `${Math.abs(n)}d atrasada`, tone: 'coral' }
  if (n === 0) return { text: 'Hoje', tone: 'coral' }
  if (n === 1) return { text: 'Amanhã', tone: 'roxo' }
  if (n <= 3) return { text: `em ${n} dias`, tone: 'roxo' }
  return { text: shortDate(d), tone: 'muted' }
}

export const initials = (name?: string | null) =>
  (name ?? '?').split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?'

export const clientName = (c?: { trade_name: string | null; company_name: string } | null) =>
  c ? c.trade_name || c.company_name : '—'
