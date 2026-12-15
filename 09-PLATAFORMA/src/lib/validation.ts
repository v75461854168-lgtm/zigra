import { z } from 'zod'

const optionalText = z.string().trim().optional().transform((v) => (v ? v : null))

export function isValidCnpj(raw: string) {
  const c = raw.replace(/\D/g, '')
  if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false
  const calc = (len: number) => {
    const w = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
    const s = w.reduce((acc, wi, i) => acc + Number(c[i]) * wi, 0)
    const r = s % 11
    return r < 2 ? 0 : 11 - r
  }
  return calc(12) === Number(c[12]) && calc(13) === Number(c[13])
}

export const formatCnpj = (v: string) => {
  const d = v.replace(/\D/g, '').slice(0, 14)
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2')
}

const optionalNumber = z.union([z.string(), z.number()]).optional()
  .transform((v) => (v === '' || v == null ? null : Number(String(v).replace(',', '.'))))
  .refine((v) => v == null || (Number.isFinite(v) && v >= 0), 'Informe um número válido')

const optionalDate = z.string().optional().transform((v) => (v ? v : null))

export const clientSchema = z.object({
  company_name: z.string().trim().min(2, 'Informe o nome da empresa'),
  trade_name: optionalText,
  cnpj: z.string().trim().optional()
    .refine((v) => !v || isValidCnpj(v), 'CNPJ inválido')
    .transform((v) => (v ? formatCnpj(v) : null)),
  segment: optionalText,
  contact_name: optionalText,
  email: z.string().trim().optional().refine((v) => !v || z.email().safeParse(v).success, 'E-mail inválido').transform((v) => v || null),
  phone: optionalText,
  whatsapp: optionalText,
  address: optionalText,
  city: optionalText,
  state: z.string().trim().max(2, 'Use a sigla (ex.: GO)').optional().transform((v) => (v ? v.toUpperCase() : null)),
  website: optionalText,
  instagram: optionalText,
  tiktok: optionalText,
  linkedin: optionalText,
  start_date: optionalDate,
  status: z.enum(['prospect', 'onboarding', 'ativo', 'pausado', 'encerrado']),
  plan: optionalText,
  services: z.array(z.string()),
  monthly_fee: optionalNumber,
  billing_day: optionalNumber.refine((v) => v == null || (v >= 1 && v <= 31), 'Dia entre 1 e 31'),
  contract_start: optionalDate,
  contract_end: optionalDate,
  account_manager_id: optionalText,
  commercial_notes: optionalText,
  color: optionalText,
}).refine((d) => !d.contract_start || !d.contract_end || d.contract_end >= d.contract_start, {
  path: ['contract_end'], message: 'O fim deve ser depois do início',
})

export const projectSchema = z.object({
  client_id: z.string().min(1, 'Escolha o cliente'),
  name: z.string().trim().min(2, 'Informe o nome do projeto'),
  description: optionalText,
  objective: optionalText,
  service: optionalText,
  owner_id: optionalText,
  start_date: optionalDate,
  due_date: optionalDate,
  priority: z.enum(['baixa', 'media', 'alta', 'urgente']),
  budget: optionalNumber,
  stage: z.enum(['backlog', 'planejado', 'em_producao', 'revisao_interna', 'aprovacao_cliente', 'aprovado', 'publicado', 'concluido']),
}).refine((d) => !d.start_date || !d.due_date || d.due_date >= d.start_date, { path: ['due_date'], message: 'O prazo deve ser depois do início' })

export const taskSchema = z.object({
  title: z.string().trim().min(2, 'Informe o título'),
  description: optionalText,
  client_id: optionalText,
  project_id: optionalText,
  parent_task_id: optionalText,
  assignee_id: optionalText,
  due_date: optionalDate,
  priority: z.enum(['baixa', 'media', 'alta', 'urgente']),
  status: z.enum(['a_fazer', 'em_andamento', 'revisao', 'bloqueada', 'concluida']),
  estimate_hours: optionalNumber,
  spent_hours: optionalNumber.transform((v) => v ?? 0),
})

/** Devolve { data } ou { errors } com a primeira mensagem de cada campo. */
export function validate<S extends z.ZodType>(schema: S, values: unknown):
  { data: z.output<S>; errors?: undefined } | { data?: undefined; errors: Record<string, string> } {
  const r = schema.safeParse(values)
  if (r.success) return { data: r.data }
  const errors: Record<string, string> = {}
  for (const issue of r.error.issues) {
    const k = String(issue.path[0] ?? 'form')
    if (!errors[k]) errors[k] = issue.message
  }
  return { errors }
}
