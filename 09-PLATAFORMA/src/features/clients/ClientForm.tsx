import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Field, Input, Modal, Select, Textarea } from '@/components/ui'
import { useToast } from '@/components/ui/toast'
import { useSave, useServices, useStaff } from '@/hooks/data'
import { clientStatus } from '@/lib/labels'
import type { Client } from '@/lib/types'
import { clientSchema, formatCnpj, validate } from '@/lib/validation'
import { useAuth } from '@/features/auth/AuthProvider'
import { cn } from '@/lib/cn'

const COLORS = ['#B7F34A', '#6655F5', '#FF705D', '#F5F2EB']

type FormState = Record<string, string | string[]>

function initial(c?: Client | null): FormState {
  return {
    company_name: c?.company_name ?? '',
    trade_name: c?.trade_name ?? '',
    cnpj: c?.cnpj ?? '',
    segment: c?.segment ?? '',
    contact_name: c?.contact_name ?? '',
    email: c?.email ?? '',
    phone: c?.phone ?? '',
    whatsapp: c?.whatsapp ?? '',
    address: c?.address ?? '',
    city: c?.city ?? '',
    state: c?.state ?? '',
    website: c?.website ?? '',
    instagram: c?.socials?.instagram ?? '',
    tiktok: c?.socials?.tiktok ?? '',
    linkedin: c?.socials?.linkedin ?? '',
    start_date: c?.start_date ?? '',
    status: c?.status ?? 'onboarding',
    plan: c?.plan ?? '',
    services: c?.services ?? [],
    monthly_fee: c?.monthly_fee?.toString() ?? '',
    billing_day: c?.billing_day?.toString() ?? '',
    contract_start: c?.contract_start ?? '',
    contract_end: c?.contract_end ?? '',
    account_manager_id: c?.account_manager_id ?? '',
    commercial_notes: c?.commercial_notes ?? '',
    color: c?.color ?? COLORS[0],
  }
}

export function ClientForm({ open, onClose, client }: { open: boolean; onClose: () => void; client?: Client | null }) {
  const [v, setV] = useState<FormState>(initial(client))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [section, setSection] = useState<'empresa' | 'contato' | 'comercial'>('empresa')
  const save = useSave<Partial<Client>>('clients')
  const staff = useStaff()
  const services = useServices()
  const toast = useToast()
  const navigate = useNavigate()
  const { profile } = useAuth()

  useEffect(() => { if (open) { setV(initial(client)); setErrors({}); setSection('empresa') } }, [open, client])

  const set = (k: string) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }))
  const toggleService = (name: string) =>
    setV((s) => {
      const cur = s.services as string[]
      return { ...s, services: cur.includes(name) ? cur.filter((x) => x !== name) : [...cur, name] }
    })

  const err = (k: string) => errors[k]
  const sectionOf: Record<string, typeof section> = {
    company_name: 'empresa', cnpj: 'empresa', state: 'contato', email: 'contato',
    monthly_fee: 'comercial', billing_day: 'comercial', contract_end: 'comercial',
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const r = validate(clientSchema, v)
    if (r.errors) {
      setErrors(r.errors)
      const first = Object.keys(r.errors)[0]
      if (sectionOf[first]) setSection(sectionOf[first])
      return
    }
    const { instagram, tiktok, linkedin, ...rest } = r.data
    const socials = Object.fromEntries(Object.entries({ instagram, tiktok, linkedin }).filter(([, x]) => x))
    try {
      const row = await save.mutateAsync({
        ...(client ? { id: client.id } : { created_by: profile?.id }),
        ...rest,
        socials,
      } as Partial<Client>) as unknown as Client
      toast.success(client ? 'Cliente atualizado.' : 'Cliente cadastrado. Estrutura inicial criada.')
      onClose()
      if (!client) navigate(`/clientes/${row.id}`)
    } catch (e) {
      toast.error(e)
    }
  }

  const services_ = services.data ?? []

  return (
    <Modal open={open} onClose={onClose} kicker={client ? 'Editar cliente' : 'Novo cliente'} title={client ? (client.trade_name || client.company_name) : 'Cadastrar cliente'} width="max-w-2xl"
      footer={<>
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button type="submit" form="client-form" loading={save.isPending}>{client ? 'Salvar alterações' : 'Cadastrar cliente'}</Button>
      </>}>
      <div className="mb-5 flex gap-1 rounded-full border border-offwhite/10 bg-ink-950 p-1 text-[13px]">
        {(['empresa', 'contato', 'comercial'] as const).map((s) => (
          <button key={s} type="button" onClick={() => setSection(s)}
            className={cn('flex-1 rounded-full py-1.5 capitalize transition-colors', section === s ? 'bg-offwhite font-semibold text-carvao' : 'text-offwhite/55 hover:text-offwhite')}>
            {s === 'empresa' ? 'Empresa' : s === 'contato' ? 'Contato e redes' : 'Comercial'}
          </button>
        ))}
      </div>

      <form id="client-form" onSubmit={submit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {section === 'empresa' && <>
          <Field label="Nome da empresa (razão social)" required error={err('company_name')} className="sm:col-span-2">
            <Input autoFocus value={v.company_name as string} onChange={set('company_name')} placeholder="Ex.: Atelier Aurora Ltda." />
          </Field>
          <Field label="Nome fantasia" error={err('trade_name')}>
            <Input value={v.trade_name as string} onChange={set('trade_name')} />
          </Field>
          <Field label="CNPJ" error={err('cnpj')}>
            <Input value={v.cnpj as string} onChange={(e) => setV((s) => ({ ...s, cnpj: formatCnpj(e.target.value) }))} placeholder="00.000.000/0000-00" inputMode="numeric" />
          </Field>
          <Field label="Segmento">
            <Input value={v.segment as string} onChange={set('segment')} placeholder="Ex.: Moda praia" />
          </Field>
          <Field label="Status do relacionamento">
            <Select value={v.status as string} onChange={set('status')}>
              {Object.entries(clientStatus).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
            </Select>
          </Field>
          <Field label="Data de início">
            <Input type="date" value={v.start_date as string} onChange={set('start_date')} />
          </Field>
          <Field label="Responsável interno">
            <Select value={v.account_manager_id as string} onChange={set('account_manager_id')}>
              <option value="">Sem responsável</option>
              {staff.data.map((p) => <option key={p.id} value={p.id}>{p.full_name ?? p.email}</option>)}
            </Select>
          </Field>
          <Field label="Cor de identificação" className="sm:col-span-2">
            <div className="flex gap-2">
              {COLORS.map((c) => (
                <button key={c} type="button" onClick={() => setV((s) => ({ ...s, color: c }))} aria-label={`Cor ${c}`}
                  className={cn('h-8 w-8 rounded-full border-2 transition-transform', v.color === c ? 'scale-110 border-offwhite' : 'border-transparent')}
                  style={{ background: c }} />
              ))}
            </div>
          </Field>
        </>}

        {section === 'contato' && <>
          <Field label="Responsável no cliente"><Input value={v.contact_name as string} onChange={set('contact_name')} /></Field>
          <Field label="E-mail" error={err('email')}><Input type="email" value={v.email as string} onChange={set('email')} /></Field>
          <Field label="Telefone"><Input value={v.phone as string} onChange={set('phone')} inputMode="tel" /></Field>
          <Field label="WhatsApp"><Input value={v.whatsapp as string} onChange={set('whatsapp')} inputMode="tel" /></Field>
          <Field label="Endereço" className="sm:col-span-2"><Input value={v.address as string} onChange={set('address')} /></Field>
          <Field label="Cidade"><Input value={v.city as string} onChange={set('city')} /></Field>
          <Field label="UF" error={err('state')}><Input value={v.state as string} onChange={set('state')} maxLength={2} /></Field>
          <Field label="Site"><Input value={v.website as string} onChange={set('website')} placeholder="https://" /></Field>
          <Field label="Instagram"><Input value={v.instagram as string} onChange={set('instagram')} placeholder="@marca" /></Field>
          <Field label="TikTok"><Input value={v.tiktok as string} onChange={set('tiktok')} placeholder="@marca" /></Field>
          <Field label="LinkedIn"><Input value={v.linkedin as string} onChange={set('linkedin')} /></Field>
        </>}

        {section === 'comercial' && <>
          <Field label="Plano contratado">
            <Select value={v.plan as string} onChange={set('plan')}>
              <option value="">Sem plano recorrente</option>
              {services_.filter((s) => s.kind === 'recorrente').map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </Select>
          </Field>
          <Field label="Valor mensal (R$)" error={err('monthly_fee')}>
            <Input value={v.monthly_fee as string} onChange={set('monthly_fee')} inputMode="decimal" placeholder="0,00" />
          </Field>
          <Field label="Dia de vencimento" error={err('billing_day')}>
            <Input value={v.billing_day as string} onChange={set('billing_day')} inputMode="numeric" placeholder="10" />
          </Field>
          <div className="hidden sm:block" />
          <Field label="Início do contrato"><Input type="date" value={v.contract_start as string} onChange={set('contract_start')} /></Field>
          <Field label="Fim do contrato" error={err('contract_end')}><Input type="date" value={v.contract_end as string} onChange={set('contract_end')} /></Field>
          <Field label="Serviços contratados" className="sm:col-span-2">
            <div className="flex flex-wrap gap-2">
              {services_.map((s) => {
                const on = (v.services as string[]).includes(s.name)
                return (
                  <button key={s.id} type="button" onClick={() => toggleService(s.name)}
                    className={cn('rounded-full border px-3 py-1.5 text-[12px] transition-colors',
                      on ? 'border-lime bg-lime/15 text-lime' : 'border-offwhite/12 text-offwhite/60 hover:border-offwhite/30')}>
                    {s.name}
                  </button>
                )
              })}
            </div>
          </Field>
          <Field label="Observações comerciais" className="sm:col-span-2">
            <Textarea value={v.commercial_notes as string} onChange={set('commercial_notes')} />
          </Field>
        </>}
      </form>
    </Modal>
  )
}
