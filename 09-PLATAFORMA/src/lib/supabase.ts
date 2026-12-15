import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(url && anonKey)

// A anon key é pública; o isolamento de dados é garantido pelas políticas RLS.
export const supabase = createClient(url ?? 'http://localhost:54321', anonKey ?? 'missing-key', {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
})

/** Converte erros do Supabase/Postgres em mensagens legíveis. */
export function errorMessage(err: unknown): string {
  if (!err) return 'Erro desconhecido.'
  const e = err as { message?: string; code?: string; details?: string }
  if (e.code === '42501') return e.message?.includes('row-level security')
    ? 'Você não tem permissão para esta ação.'
    : e.message ?? 'Sem permissão.'
  if (e.code === '23505') return 'Já existe um registro com esses dados.'
  if (e.code === '23503') return 'Este registro está vinculado a outros dados.'
  if (e.code === '23514') return 'Algum valor está fora do formato permitido.'
  if (e.message === 'Invalid login credentials') return 'E-mail ou senha incorretos.'
  if (e.message === 'Email not confirmed') return 'Confirme seu e-mail antes de entrar.'
  if (e.message?.includes('Password should be')) return 'A senha precisa ter pelo menos 6 caracteres.'
  if (e.message === 'User already registered') return 'Este e-mail já tem conta.'
  return e.message ?? String(err)
}

/** Lança o erro da resposta do Supabase, ou devolve os dados. */
export function unwrap<T>(res: { data: T | null; error: unknown }): T {
  if (res.error) throw res.error
  return res.data as T
}
