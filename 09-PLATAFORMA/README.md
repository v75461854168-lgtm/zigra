# ZIGRA Studio — Agency Management Platform

Plataforma de gestão operacional da agência: clientes, projetos, tarefas, aprovações e indicadores em um só lugar.
React + TypeScript + Vite + Tailwind no front, Supabase (PostgreSQL, Auth, Storage, RLS) no back, deploy na Vercel.

## O que está pronto (entrega 1)

| Fase | Módulo | Status |
|---|---|---|
| 1 | Identidade visual (tokens, fontes e logotipos oficiais de `02-BRANDING`) | ✅ |
| 1 | Layout: menu lateral recolhível, busca global (Ctrl K), notificações em tempo real, atalhos de criação, indicador de pendências, perfil | ✅ |
| 1 | Autenticação: login, criação de conta por convite, recuperação de senha, acesso pendente | ✅ |
| 1 | Banco de dados completo (todas as entidades das 5 fases), RLS e regras de negócio | ✅ |
| 1 | Overview com indicadores calculados do banco, filtros por período e cliente | ✅ |
| 1 | CRM de clientes: cadastro validado (CNPJ, e-mail), lista/cards, perfil com 11 abas | ✅ |
| 2 | Projetos: Kanban com arrastar e soltar, Lista, Calendário, Timeline; equipe, modelos, comentários, anexos, histórico | ✅ |
| 2 | Tarefas: Kanban, Lista, Minhas, Atrasadas, por cliente e por responsável; subtarefas, horas, comentários, anexos | ✅ |
| 4 | Equipe: papéis, convites, capacidade e carga de trabalho | ✅ |
| 3 | Portal do cliente (versão inicial): projetos, contrato, aprovar / pedir alteração / reprovar | ✅ |
| 2 | Calendário editorial, Produção, Central de Aprovações (telas da equipe) | Próxima entrega |
| 3–5 | Publicações, Campanhas, Biblioteca, Performance, Financeiro, ZIGRA AI | Banco pronto, telas nas próximas fases |

Os módulos ainda sem tela aparecem no menu com a marca da fase (F2…F5) e abrem uma página de roadmap. Nenhum botão fica sem função.

## Regras garantidas pelo banco (não só pela interface)

- **Isolamento entre clientes (RLS):** usuário-cliente só lê os próprios projetos, conteúdos enviados para aprovação, arquivos marcados como visíveis e comentários não internos. Nunca vê tarefas, financeiro, histórico interno ou outros clientes.
- **Papéis:** `admin`, `manager` (gestor, vê financeiro e exclui), `member` (equipe), `client` (portal), `pending` (sem acesso). O primeiro usuário vira admin; os demais dependem de convite. Só admin muda papéis.
- **Nenhuma publicação sem aprovação humana registrada:** `aprovado` só pode ser gravado via tabela `approvals`; publicação exige aprovação da versão atual; editar um conteúdo aprovado cria nova versão e volta para revisão.
- **Publicação automática** exige integração conectada **e** autorização explícita de um admin. Nenhuma integração é simulada.
- **Campanhas:** ativar ou mudar orçamento exige aprovação de um gestor.
- **Automações** (com histórico em `automation_runs`): estrutura inicial do cliente, tarefas a partir de modelo, progresso automático do projeto, notificação do cliente, alteração volta para produção, aprovação libera publicação, alertas de prazo.
- **Dados demonstrativos** marcados com `is_demo`, carregados e apagados em Configurações. Não geram métricas de performance.

## Como colocar no ar

### 1. Supabase
1. Crie um projeto em [supabase.com](https://supabase.com).
2. Aplique as migrações de `supabase/migrations` (em ordem):
   - pelo CLI: `npx supabase link --project-ref SEU_REF` e `npx supabase db push`, **ou**
   - pelo painel: SQL Editor → cole e rode cada arquivo, do 001 ao 003.
3. Em **Authentication → URL Configuration**, defina o *Site URL* com o endereço da Vercel e adicione `https://SEU-DOMINIO/redefinir-senha` aos *Redirect URLs*.
4. Copie *Project URL* e *anon public key* (Project Settings → API).

### 2. Vercel
1. Importe o repositório e defina **Root Directory = `09-PLATAFORMA`** (framework: Vite).
2. Variáveis de ambiente: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. Faça o deploy. A **primeira conta criada vira administradora**: crie a sua antes de divulgar o link.

> A anon key é pública por natureza; a segurança vem das políticas RLS. Nunca coloque a `service_role` key no front.

### 3. Primeiro uso
1. Entre e vá em **Configurações → Carregar dados demo** para explorar (apague depois no mesmo lugar).
2. Em **Equipe → Convidar**, registre o e-mail e o papel de cada pessoa; ela cria a conta com esse e-mail e o papel é aplicado.
3. Para dar acesso a um cliente, convide com papel **Cliente (portal)** e escolha a empresa.

Opcional: agende `select public.generate_deadline_alerts();` com `pg_cron` (o app já executa essa função ao abrir).

## Desenvolvimento local

```bash
cd 09-PLATAFORMA
npm install
npx supabase start        # requer Docker; aplica as migrações
cp .env.example .env.local # preencha com a URL e a anon key exibidas
npm run dev
```

`npm run build` faz checagem de tipos e build de produção.

## Estrutura

```
src/
  components/ui        design system (botões, campos, modais, gaveta, KPI, abas…)
  components/layout    shell, menu lateral, cabeçalho
  components/shared    comentários, anexos (Storage), histórico
  features/<módulo>    páginas e formulários por módulo
  hooks/data.ts        consultas e mutações (TanStack Query + supabase-js)
  lib/                 tipos, rótulos, formatação, validação (zod)
supabase/migrations    001 schema · 002 RLS, regras e automações · 003 catálogo e dados demo
```

Identidade: cores, fontes (Space Grotesk / DM Sans, licença OFL) e logotipos vêm de `02-BRANDING` sem alteração; os grafismos usam a barra diagonal de −15° do sistema visual.
