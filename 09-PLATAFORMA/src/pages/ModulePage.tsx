import { useLocation } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { Button, PageHeader } from '@/components/ui'
import { NAV } from '@/components/layout/nav'
import { cn } from '@/lib/cn'

const PHASES = [
  { n: 1, name: 'Fundamentos', items: 'Identidade visual, layout, autenticação, dashboard, banco de dados, clientes' },
  { n: 2, name: 'Operação', items: 'Projetos, tarefas, calendário, produção, aprovações' },
  { n: 3, name: 'Entrega', items: 'Publicações, campanhas, biblioteca, portal do cliente' },
  { n: 4, name: 'Gestão', items: 'Financeiro, equipe, performance, relatórios' },
  { n: 5, name: 'Inteligência', items: 'ZIGRA AI, automações, integrações externas' },
]

/** Página de módulo ainda não liberado: mostra em que fase entra e o que já existe no banco. */
export function ModulePage() {
  const { pathname } = useLocation()
  const item = NAV.find((n) => n.to === pathname)
  if (!item) return null
  return (
    <div>
      <PageHeader kicker={`Fase ${item.phase} · ${PHASES[item.phase - 1].name}`} title={item.label} description={item.description} />
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <section className="editorial relative overflow-hidden p-8">
          <div aria-hidden className="z-bar absolute -right-12 top-10 h-4 w-72 bg-lime" />
          <div aria-hidden className="z-bar absolute -right-16 top-[4.2rem] h-1.5 w-56 bg-roxo" />
          <item.icon className="relative h-8 w-8" strokeWidth={1.6} />
          <h2 className="relative mt-6 max-w-md text-[34px] font-semibold leading-[1] tracking-[-0.045em]">Este módulo entra na próxima etapa de desenvolvimento.</h2>
          <p className="relative mt-4 max-w-lg text-[14px] text-carvao/70">
            As tabelas, relacionamentos e regras de segurança dele já estão no banco de dados. Os dados aparecem nas abas do perfil de cada cliente
            e passam a ter uma tela própria quando a fase {item.phase} for entregue.
          </p>
          <Link to="/clientes" className="relative mt-6 inline-block"><Button variant="light" className="!bg-carvao !text-offwhite">Ver no perfil dos clientes</Button></Link>
        </section>
        <section className="surface p-6">
          <p className="kicker mb-4">Roadmap</p>
          <ol className="flex flex-col">
            {PHASES.map((p) => (
              <li key={p.n} className={cn('flex gap-4 border-b hairline py-3 last:border-0', p.n === item.phase && 'text-offwhite', p.n !== item.phase && 'text-offwhite/45')}>
                <span className={cn('font-display text-[22px] font-semibold leading-none', p.n === item.phase ? 'text-lime' : '')}>{String(p.n).padStart(2, '0')}</span>
                <div><p className="text-[14px] font-semibold">{p.name}</p><p className="text-[12px]">{p.items}</p></div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
