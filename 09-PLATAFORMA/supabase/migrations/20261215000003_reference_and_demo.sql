-- ============================================================================
-- ZIGRA Studio — Migration 003: dados de referência e dados demonstrativos
-- ============================================================================

-- Catálogo real de serviços (04-COMERCIAL/servicos/ARQUITETURA_DE_SERVICOS.md,
-- valores de referência de 14/12/2026 — o preço final é confirmado em proposta)
insert into public.services (name, kind, price_min, price_max, description) values
  ('Diagnóstico de Vitrine Digital', 'entrada', 750, 1200, 'Oferta de entrada: leitura do perfil, loja e comunicação com plano de ação.'),
  ('Fashion Start', 'recorrente', 1490, 1490, 'Gestão criativa de conteúdo (essencial).'),
  ('Fashion Growth', 'recorrente', 2490, 2490, 'Conteúdo + aquisição.'),
  ('Fashion Performance', 'recorrente', 3990, 3990, 'Operação completa.'),
  ('Identidade de Marca', 'projeto', 2500, 5000, 'Posicionamento, logotipo, paleta, tipografia, mini-manual e templates.'),
  ('Campanha de Coleção (com IA)', 'projeto', 1200, 2500, 'Conceito, moodboard, imagens, carrossel, stories, reel e criativos de anúncio.'),
  ('Landing Page', 'projeto', 1800, 3500, 'Página responsiva com WhatsApp e analytics básico.'),
  ('Site institucional', 'projeto', 3000, 6000, 'Até 5 páginas.'),
  ('Setup de Meta Ads', 'projeto', 500, 1000, 'Estrutura de conta, pixel, públicos, 1 campanha e 3 criativos.'),
  ('Implantação inicial', 'projeto', 600, 1200, 'Organização de acessos, briefing, linha editorial e planejamento do 1º mês.')
on conflict (name) do nothing;

insert into public.automations (key, name, description, enabled, external) values
  ('cliente_estrutura_inicial', 'Estrutura inicial do cliente', 'Ao cadastrar um cliente, cria a estratégia em branco e um projeto de onboarding.', true, false),
  ('projeto_modelo_tarefas', 'Tarefas a partir de modelo', 'Ao criar um projeto, permite gerar tarefas a partir de um modelo.', true, false),
  ('tarefa_atualiza_progresso', 'Progresso automático', 'Ao concluir uma tarefa, recalcula o progresso do projeto.', true, false),
  ('aprovacao_notifica_cliente', 'Notificar cliente', 'Ao enviar conteúdo para aprovação, notifica os usuários do cliente.', true, false),
  ('alteracao_volta_producao', 'Alteração volta para produção', 'Ao solicitar alteração, o conteúdo retorna para produção.', true, false),
  ('aprovacao_habilita_publicacao', 'Aprovação libera publicação', 'Ao aprovar um conteúdo, habilita a etapa de publicação.', true, false),
  ('prazo_alerta', 'Alertas de prazo', 'Gera alertas para prazos próximos (2 dias) e atrasados.', true, false),
  ('fechamento_mensal', 'Fechamento mensal', 'Ao concluir um mês, prepara os dados para relatório.', false, false),
  ('publicacao_automatica', 'Publicação automática', 'Publica via API oficial. Exige integração conectada e autorização explícita.', false, true)
on conflict (key) do nothing;

insert into public.project_templates (name, description, tasks) values
  ('Ciclo mensal de conteúdo', 'Fluxo do Fashion Start: planejamento → produção → aprovação → publicação → relatório.',
   '[{"title":"Reunião de pauta do mês","offset_days":0,"estimate_hours":1},
     {"title":"Calendário editorial do mês","offset_days":2,"estimate_hours":3},
     {"title":"Produção das peças da semana 1–2","offset_days":6,"estimate_hours":6},
     {"title":"Revisão interna","offset_days":8,"estimate_hours":1},
     {"title":"Envio para aprovação do cliente","offset_days":9,"estimate_hours":0.5},
     {"title":"Produção das peças da semana 3–4","offset_days":16,"estimate_hours":6},
     {"title":"Programação das publicações","offset_days":18,"estimate_hours":1.5},
     {"title":"Relatório mensal","offset_days":29,"estimate_hours":2}]'::jsonb),
  ('Identidade de Marca', 'Diagnóstico ao mini-manual, com 2 rodadas de revisão por etapa.',
   '[{"title":"Briefing e diagnóstico","offset_days":0,"estimate_hours":3},
     {"title":"Posicionamento, persona e tom de voz","offset_days":5,"estimate_hours":5},
     {"title":"Moodboard e direção visual","offset_days":8,"estimate_hours":3},
     {"title":"Logotipo: 2 rotas","offset_days":13,"estimate_hours":8},
     {"title":"Refinamento da rota escolhida","offset_days":17,"estimate_hours":4},
     {"title":"Paleta e tipografia","offset_days":19,"estimate_hours":2},
     {"title":"Mini-manual (10–15 páginas)","offset_days":23,"estimate_hours":6},
     {"title":"6 templates de feed","offset_days":26,"estimate_hours":4}]'::jsonb),
  ('Landing Page', 'Página responsiva com integração de WhatsApp.',
   '[{"title":"Briefing e estrutura de seções","offset_days":0,"estimate_hours":2},
     {"title":"Textos","offset_days":4,"estimate_hours":3},
     {"title":"Layout","offset_days":8,"estimate_hours":6},
     {"title":"Desenvolvimento","offset_days":13,"estimate_hours":8},
     {"title":"Pixel, analytics e WhatsApp","offset_days":15,"estimate_hours":1.5},
     {"title":"Revisão e publicação","offset_days":17,"estimate_hours":2}]'::jsonb)
on conflict (name) do nothing;

-- ---------------------------------------------------------------------------
-- Dados demonstrativos — empresas fictícias, rotuladas "DEMO".
-- Nenhuma métrica de performance é gerada: relatórios mostram só dados reais.
-- ---------------------------------------------------------------------------
create or replace function public.seed_demo_data() returns text
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  c1 uuid; c2 uuid; c3 uuid;
  p1 uuid; p2 uuid; p3 uuid; p4 uuid;
  m date := date_trunc('month', current_date)::date;
  i int;
begin
  if not public.is_admin() then
    raise exception 'Somente administradores carregam dados demonstrativos.' using errcode = '42501';
  end if;
  if exists (select 1 from public.clients where is_demo) then
    return 'Os dados demonstrativos já estão carregados.';
  end if;

  insert into public.clients (company_name, trade_name, segment, contact_name, email, city, state, socials, status,
    plan, services, monthly_fee, billing_day, start_date, contract_start, contract_end, account_manager_id, color, is_demo, created_by,
    commercial_notes)
  values ('DEMO Atelier Aurora Ltda.', 'DEMO · Atelier Aurora', 'Moda feminina autoral', 'Contato fictício', 'demo-aurora@exemplo.invalid',
    'Goiânia', 'GO', '{"instagram":"@demo.aurora"}', 'ativo', 'Fashion Growth', '{"Fashion Growth"}', 2490, 10,
    m - 120, m - 120, m + 240, me, '#B7F34A', true, me, 'Cliente demonstrativo. Pode ser apagado em Configurações.')
  returning id into c1;

  insert into public.clients (company_name, trade_name, segment, contact_name, email, city, state, socials, status,
    plan, services, monthly_fee, billing_day, start_date, contract_start, contract_end, account_manager_id, color, is_demo, created_by,
    commercial_notes)
  values ('DEMO Praia Norte Moda Praia ME', 'DEMO · Praia Norte', 'Moda praia', 'Contato fictício', 'demo-praianorte@exemplo.invalid',
    'Florianópolis', 'SC', '{"instagram":"@demo.praianorte"}', 'ativo', 'Fashion Start', '{"Fashion Start","Setup de Meta Ads"}', 1490, 5,
    m - 60, m - 60, current_date + 20, me, '#6655F5', true, me, 'Cliente demonstrativo. Contrato vence em breve (para demonstrar o alerta).')
  returning id into c2;

  insert into public.clients (company_name, trade_name, segment, contact_name, email, city, state, socials, status,
    services, start_date, account_manager_id, color, is_demo, created_by, commercial_notes)
  values ('DEMO Kora Acessórios Ltda.', 'DEMO · Kora Acessórios', 'Acessórios e bijuterias', 'Contato fictício', 'demo-kora@exemplo.invalid',
    'São Paulo', 'SP', '{"instagram":"@demo.kora"}', 'onboarding',
    '{"Identidade de Marca"}', m, me, '#FF705D', true, me, 'Cliente demonstrativo em onboarding.')
  returning id into c3;

  update public.client_strategies set
    positioning = 'Exemplo demonstrativo: moda autoral para mulheres que compram por identificação, não por preço.',
    audience = 'Exemplo demonstrativo: mulheres de 28 a 45 anos.',
    tone_of_voice = 'Próximo, confiante, sem exageros.',
    editorial_pillars = '{"Produto","Bastidores","Estilo","Prova social"}',
    goals = 'Exemplo demonstrativo: organizar a presença digital e lançar a coleção de verão.'
  where client_id = c1;

  insert into public.contracts (client_id, title, monthly_value, start_date, end_date, status, is_demo)
  values (c1, 'Fashion Growth — 12 meses', 2490, m - 120, m + 240, 'ativo', true),
         (c2, 'Fashion Start — 3 meses', 1490, m - 60, current_date + 20, 'ativo', true);

  insert into public.projects (client_id, name, description, objective, service, owner_id, start_date, due_date, priority, budget, stage, is_demo, created_by)
  values (c1, 'Campanha Coleção Verão', 'Projeto demonstrativo.', 'Lançar a coleção com conceito, imagens e anúncios.',
          'Campanha de Coleção (com IA)', me, m - 10, m + 20, 'alta', 2200, 'em_producao', true, me)
  returning id into p1;
  insert into public.projects (client_id, name, description, objective, service, owner_id, start_date, due_date, priority, stage, is_demo, created_by)
  values (c1, 'Conteúdo mensal', 'Projeto demonstrativo.', 'Ciclo mensal de conteúdo.', 'Fashion Growth', me, m, m + 29, 'media', 'aprovacao_cliente', true, me)
  returning id into p2;
  insert into public.projects (client_id, name, description, objective, service, owner_id, start_date, due_date, priority, budget, stage, is_demo, created_by)
  values (c2, 'Setup de Meta Ads', 'Projeto demonstrativo.', 'Estruturar conta, pixel e primeira campanha.', 'Setup de Meta Ads', me,
          m - 5, current_date - 1, 'urgente', 800, 'revisao_interna', true, me)
  returning id into p3;
  insert into public.projects (client_id, name, description, objective, service, owner_id, start_date, due_date, priority, budget, stage, is_demo, created_by)
  values (c3, 'Identidade de Marca', 'Projeto demonstrativo.', 'Criar a identidade visual da marca.', 'Identidade de Marca', me,
          m, m + 30, 'media', 3500, 'planejado', true, me)
  returning id into p4;

  insert into public.tasks (project_id, title, assignee_id, due_date, priority, status, estimate_hours, spent_hours, position, is_demo) values
    (p1, 'Conceito criativo da coleção', me, current_date - 6, 'alta', 'concluida', 4, 4.5, 0, true),
    (p1, 'Moodboard e referências', me, current_date - 3, 'media', 'concluida', 2, 2, 1, true),
    (p1, 'Gerar imagens da campanha', me, current_date + 2, 'alta', 'em_andamento', 6, 3, 2, true),
    (p1, 'Carrossel de lançamento', me, current_date + 5, 'media', 'a_fazer', 3, 0, 3, true),
    (p1, 'Criativos de anúncio (3)', me, current_date + 8, 'media', 'a_fazer', 3, 0, 4, true),
    (p2, 'Calendário editorial do mês', me, current_date - 2, 'alta', 'concluida', 3, 3, 0, true),
    (p2, 'Revisão interna das peças', me, current_date - 1, 'media', 'revisao', 1, 0.5, 1, true),
    (p2, 'Relatório mensal', me, m + 29, 'media', 'a_fazer', 2, 0, 2, true),
    (p3, 'Instalar pixel e eventos', me, current_date - 4, 'urgente', 'bloqueada', 1.5, 0.5, 0, true),
    (p3, 'Criar públicos personalizados', me, current_date - 2, 'alta', 'a_fazer', 1, 0, 1, true),
    (p4, 'Briefing e diagnóstico', me, current_date + 1, 'media', 'em_andamento', 3, 1, 0, true),
    (p4, 'Moodboard e direção visual', me, current_date + 9, 'media', 'a_fazer', 3, 0, 1, true);

  -- Conteúdos do calendário (apenas planejamento; nada aprovado ou publicado)
  for i in 0..7 loop
    insert into public.contents (client_id, project_id, network, scheduled_at, format, theme, pillar, caption, owner_id, approval_status, is_demo)
    values (case when i % 2 = 0 then c1 else c2 end,
            case when i % 2 = 0 then p2 else null end,
            'instagram',
            (current_date + (i * 2 - 3))::timestamp + time '10:00',
            (array['feed','carrossel','reels','stories'])[1 + i % 4]::public.content_format,
            (array['Bastidores da coleção','Como usar: 3 looks','Peça da semana','Depoimento de cliente',
                   'Detalhes do tecido','Lançamento: contagem regressiva','Look do dia','Perguntas frequentes'])[1 + i],
            (array['Bastidores','Estilo','Produto','Prova social'])[1 + i % 4],
            'Legenda demonstrativa.', me,
            (array['rascunho','em_revisao_interna','aguardando_cliente','rascunho'])[1 + i % 4]::public.approval_status,
            true);
  end loop;

  -- Lançamentos financeiros demonstrativos (receitas e despesas dos últimos meses)
  for i in 0..4 loop
    insert into public.finance_entries (type, category, description, amount, client_id, competence_date, due_date, paid_at, is_demo, created_by)
    values ('receita', 'mensalidade', 'DEMO · Mensalidade Atelier Aurora', 2490, c1,
            (m - make_interval(months => i))::date, (m - make_interval(months => i))::date + 9,
            case when i > 0 then (m - make_interval(months => i))::date + 9 end, true, me);
    if i < 2 then
      insert into public.finance_entries (type, category, description, amount, client_id, competence_date, due_date, paid_at, is_demo, created_by)
      values ('receita', 'mensalidade', 'DEMO · Mensalidade Praia Norte', 1490, c2,
              (m - make_interval(months => i))::date, (m - make_interval(months => i))::date + 4,
              case when i > 0 then (m - make_interval(months => i))::date + 4 end, true, me);
    end if;
    insert into public.finance_entries (type, category, description, amount, competence_date, due_date, paid_at, is_demo, created_by)
    values ('despesa', 'software', 'DEMO · Ferramentas e softwares', 350,
            (m - make_interval(months => i))::date, (m - make_interval(months => i))::date + 14,
            case when i > 0 then (m - make_interval(months => i))::date + 14 end, true, me);
  end loop;
  insert into public.finance_entries (type, category, description, amount, client_id, project_id, competence_date, due_date, is_demo, created_by)
  values ('receita', 'projeto', 'DEMO · Campanha Coleção Verão (50%)', 1100, c1, p1, m, m + 15, true, me),
         ('despesa', 'freelancer', 'DEMO · Freelancer de vídeo', 450, null, p1, m, m + 20, true, me);

  return 'Dados demonstrativos carregados: 3 clientes, 4 projetos, 12 tarefas, 8 conteúdos e lançamentos financeiros.';
end $$;

create or replace function public.clear_demo_data() returns text
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then
    raise exception 'Somente administradores apagam dados demonstrativos.' using errcode = '42501';
  end if;
  delete from public.finance_entries where is_demo;
  delete from public.files where is_demo;
  delete from public.clients where is_demo;   -- remove em cascata projetos, tarefas, conteúdos etc.
  get diagnostics n = row_count;
  delete from public.projects where is_demo;
  delete from public.tasks where is_demo;
  return n || ' clientes demonstrativos e todos os dados relacionados foram apagados.';
end $$;

revoke execute on function public.seed_demo_data() from anon;
revoke execute on function public.clear_demo_data() from anon;
