-- ============================================================================
-- ZIGRA Studio — Migration 002: papéis, RLS, regras de negócio e automações
-- ============================================================================

-- ---------------------------------------------------------------------------
-- Funções de papel (security definer para não recursar nas políticas)
-- ---------------------------------------------------------------------------
create or replace function public.my_role() returns public.user_role
language sql stable security definer set search_path = public as $$
  select coalesce(
    (select role from public.profiles where id = auth.uid() and status = 'ativo'),
    'pending'::public.user_role)
$$;

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() in ('admin', 'manager', 'member')
$$;

create or replace function public.is_manager() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() in ('admin', 'manager')
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select public.my_role() = 'admin'
$$;

create or replace function public.my_client_id() returns uuid
language sql stable security definer set search_path = public as $$
  select client_id from public.profiles
  where id = auth.uid() and role = 'client' and status = 'ativo'
$$;

-- ---------------------------------------------------------------------------
-- Novo usuário → perfil. O primeiro vira admin; os demais dependem de convite.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  inv public.invitations%rowtype;
  first_user boolean;
begin
  select not exists (select 1 from public.profiles) into first_user;
  select * into inv from public.invitations
    where lower(email) = lower(new.email) and accepted_at is null
    order by created_at desc limit 1;

  insert into public.profiles (id, email, full_name, role, client_id, job_title)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    case when first_user then 'admin'::public.user_role
         when inv.id is not null then inv.role
         else 'pending'::public.user_role end,
    case when inv.id is not null then inv.client_id end,
    case when first_user then 'Administrador(a)' else inv.job_title end
  );

  if inv.id is not null then
    update public.invitations set accepted_at = now() where id = inv.id;
  end if;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Só admin altera papel, status ou vínculo de cliente de um perfil.
-- (security invoker de propósito: current_user identifica quem chamou pela API)
create or replace function public.guard_profile_update() returns trigger
language plpgsql set search_path = public as $$
begin
  if (new.role is distinct from old.role
      or new.status is distinct from old.status
      or new.client_id is distinct from old.client_id
      or new.email is distinct from old.email)
     and current_user in ('authenticated', 'anon')
     and not public.is_admin() then
    raise exception 'Somente administradores alteram papel, status ou vínculo de um usuário.'
      using errcode = '42501';
  end if;
  if old.role = 'admin' and new.role <> 'admin'
     and (select count(*) from public.profiles where role = 'admin' and status = 'ativo') <= 1 then
    raise exception 'A plataforma precisa de pelo menos um administrador ativo.';
  end if;
  return new;
end $$;
create trigger profiles_guard before update on public.profiles
  for each row execute function public.guard_profile_update();

-- Ao excluir um cliente, os acessos do portal desse cliente são desativados.
create or replace function public.before_client_delete() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set role = 'pending', client_id = null, status = 'inativo'
   where client_id = old.id;
  return old;
end $$;
create trigger clients_before_delete before delete on public.clients
  for each row execute function public.before_client_delete();

-- ---------------------------------------------------------------------------
-- Utilitários: automações e histórico
-- ---------------------------------------------------------------------------
create or replace function public.automation_enabled(p_key text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select enabled from public.automations where key = p_key), false)
$$;

create or replace function public.log_automation(
  p_key text, p_status public.automation_run_status, p_client uuid,
  p_entity_type text, p_entity uuid, p_message text
) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into public.automation_runs (automation_key, status, client_id, entity_type, entity_id, message)
  values (p_key, p_status,
          case when p_client is not null and exists (select 1 from public.clients where id = p_client) then p_client end,
          p_entity_type, p_entity, p_message);
end $$;

create or replace function public.notify(
  p_user uuid, p_kind text, p_title text, p_body text, p_link text, p_dedupe text default null
) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_user is null then return; end if;
  insert into public.notifications (user_id, kind, title, body, link, dedupe_key)
  values (p_user, p_kind, p_title, p_body, p_link, p_dedupe)
  on conflict (user_id, dedupe_key) where dedupe_key is not null do nothing;
end $$;

create or replace function public.log_activity() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  rec jsonb;
  old_rec jsonb;
  v_client uuid;
  v_label text;
  v_action text;
  v_details jsonb := '{}'::jsonb;
begin
  if tg_op = 'DELETE' then rec := to_jsonb(old); else rec := to_jsonb(new); end if;
  if tg_op = 'UPDATE' then old_rec := to_jsonb(old); end if;

  v_client := case when tg_table_name = 'clients' then (rec ->> 'id')::uuid
                   else nullif(rec ->> 'client_id', '')::uuid end;
  if v_client is not null and not exists (select 1 from public.clients where id = v_client) then
    v_client := null;  -- cliente sendo excluído
  end if;
  v_label := coalesce(rec ->> 'name', rec ->> 'title', rec ->> 'company_name', rec ->> 'theme', rec ->> 'description');

  if tg_op = 'INSERT' then
    v_action := 'criou';
  elsif tg_op = 'DELETE' then
    v_action := 'excluiu';
  else
    if rec ->> 'stage' is distinct from old_rec ->> 'stage' then
      v_action := 'moveu';
      v_details := jsonb_build_object('campo', 'etapa', 'de', old_rec ->> 'stage', 'para', rec ->> 'stage');
    elsif rec ->> 'status' is distinct from old_rec ->> 'status' then
      v_action := case when rec ->> 'status' = 'concluida' then 'concluiu' else 'moveu' end;
      v_details := jsonb_build_object('campo', 'status', 'de', old_rec ->> 'status', 'para', rec ->> 'status');
    elsif rec ->> 'approval_status' is distinct from old_rec ->> 'approval_status' then
      v_action := 'moveu';
      v_details := jsonb_build_object('campo', 'aprovação', 'de', old_rec ->> 'approval_status', 'para', rec ->> 'approval_status');
    else
      -- ignora atualizações automáticas sem mudança de conteúdo (ex.: progresso)
      if (rec - 'updated_at' - 'progress' - 'position') = (old_rec - 'updated_at' - 'progress' - 'position') then
        return null;
      end if;
      v_action := 'atualizou';
    end if;
  end if;

  insert into public.activity_log (actor_id, client_id, entity_type, entity_id, entity_label, action, details)
  values (auth.uid(), v_client, tg_table_name, (rec ->> 'id')::uuid, v_label, v_action, v_details);
  return null;
end $$;

create trigger clients_activity after insert or update or delete on public.clients for each row execute function public.log_activity();
create trigger projects_activity after insert or update or delete on public.projects for each row execute function public.log_activity();
create trigger tasks_activity after insert or update or delete on public.tasks for each row execute function public.log_activity();
create trigger contents_activity after insert or update or delete on public.contents for each row execute function public.log_activity();
create trigger pieces_activity after insert or update or delete on public.creative_pieces for each row execute function public.log_activity();
create trigger campaigns_activity after insert or update or delete on public.campaigns for each row execute function public.log_activity();
create trigger contracts_activity after insert or update or delete on public.contracts for each row execute function public.log_activity();

-- ---------------------------------------------------------------------------
-- Automação: novo cliente → estrutura inicial de trabalho
-- ---------------------------------------------------------------------------
create or replace function public.on_client_created() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.client_strategies (client_id) values (new.id) on conflict do nothing;
  if public.automation_enabled('cliente_estrutura_inicial') then
    insert into public.projects (client_id, name, description, stage, priority, owner_id, created_by, is_demo, start_date)
    values (new.id, 'Onboarding · ' || coalesce(new.trade_name, new.company_name),
            'Projeto criado automaticamente para organizar a implantação do cliente.',
            'planejado', 'alta', new.account_manager_id, auth.uid(), new.is_demo, current_date);
    perform public.log_automation('cliente_estrutura_inicial', 'sucesso', new.id, 'client', new.id,
      'Estratégia em branco e projeto de onboarding criados.');
  end if;
  return new;
end $$;
create trigger clients_created after insert on public.clients
  for each row execute function public.on_client_created();

-- ---------------------------------------------------------------------------
-- Tarefas: integridade, conclusão, notificações e progresso do projeto
-- ---------------------------------------------------------------------------
create or replace function public.before_task_write() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.project_id is not null then
    select client_id into new.client_id from public.projects where id = new.project_id;
  end if;
  if new.parent_task_id is not null then
    select project_id, client_id into new.project_id, new.client_id from public.tasks where id = new.parent_task_id;
  end if;
  if new.status = 'concluida' and (tg_op = 'INSERT' or old.status <> 'concluida') then
    new.completed_at := now();
  elsif new.status <> 'concluida' then
    new.completed_at := null;
  end if;
  if tg_op = 'INSERT' and new.created_by is null then
    new.created_by := auth.uid();
  end if;
  return new;
end $$;
create trigger tasks_before before insert or update on public.tasks
  for each row execute function public.before_task_write();

create or replace function public.recalc_project_progress(p_project uuid) returns void
language plpgsql security definer set search_path = public as $$
declare
  total int; done int;
begin
  if p_project is null then return; end if;
  select count(*), count(*) filter (where status = 'concluida')
    into total, done
    from public.tasks where project_id = p_project and parent_task_id is null;
  update public.projects
     set progress = case when total = 0 then 0 else round(done * 100.0 / total) end
   where id = p_project;
end $$;

create or replace function public.after_task_write() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    perform public.recalc_project_progress(old.project_id);
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    if tg_op = 'INSERT' or new.project_id is distinct from old.project_id or new.status is distinct from old.status then
      perform public.recalc_project_progress(new.project_id);
    end if;
    if new.status = 'concluida' and (tg_op = 'INSERT' or old.status <> 'concluida') and new.project_id is not null
       and public.automation_enabled('tarefa_atualiza_progresso') then
      perform public.log_automation('tarefa_atualiza_progresso', 'sucesso', new.client_id, 'task', new.id,
        'Progresso do projeto recalculado após conclusão de "' || new.title || '".');
    end if;
    if new.assignee_id is not null and new.assignee_id is distinct from auth.uid()
       and (tg_op = 'INSERT' or new.assignee_id is distinct from old.assignee_id) then
      perform public.notify(new.assignee_id, 'tarefa_atribuida', 'Nova tarefa para você',
        new.title, '/tarefas?tarefa=' || new.id);
    end if;
  end if;
  return null;
end $$;
create trigger tasks_after after insert or update or delete on public.tasks
  for each row execute function public.after_task_write();

-- Projeto criado a partir de modelo
create or replace function public.create_tasks_from_template(p_project uuid, p_template uuid) returns int
language plpgsql security invoker set search_path = public as $$
declare
  t jsonb; n int := 0; base date;
begin
  if not public.is_staff() then raise exception 'Sem permissão.' using errcode = '42501'; end if;
  select coalesce(start_date, current_date) into base from public.projects where id = p_project;
  for t in select * from jsonb_array_elements((select tasks from public.project_templates where id = p_template))
  loop
    insert into public.tasks (project_id, title, description, due_date, estimate_hours, position, priority)
    values (p_project, t ->> 'title', t ->> 'description',
            base + coalesce((t ->> 'offset_days')::int, 0),
            nullif(t ->> 'estimate_hours', '')::numeric, n, 'media');
    n := n + 1;
  end loop;
  perform public.log_automation('projeto_modelo_tarefas', 'sucesso',
    (select client_id from public.projects where id = p_project), 'project', p_project,
    n || ' tarefas geradas a partir de modelo.');
  return n;
end $$;

-- Alertas de prazo (idempotente; chamado pelo app ou por pg_cron)
create or replace function public.generate_deadline_alerts() returns int
language plpgsql security definer set search_path = public as $$
declare
  r record; n int := 0;
begin
  if auth.uid() is not null and not public.is_staff() then return 0; end if;
  if not public.automation_enabled('prazo_alerta') then return 0; end if;
  for r in
    select id, title, assignee_id, due_date, client_id from public.tasks
    where status <> 'concluida' and assignee_id is not null and due_date is not null
      and due_date <= current_date + 2
  loop
    if r.due_date < current_date then
      perform public.notify(r.assignee_id, 'tarefa_atrasada', 'Tarefa atrasada',
        r.title || ' · prazo ' || to_char(r.due_date, 'DD/MM'), '/tarefas?tarefa=' || r.id,
        'late-' || r.id || '-' || current_date);
    else
      perform public.notify(r.assignee_id, 'prazo_proximo', 'Prazo próximo',
        r.title || ' · vence ' || to_char(r.due_date, 'DD/MM'), '/tarefas?tarefa=' || r.id,
        'due-' || r.id || '-' || r.due_date);
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;

-- ---------------------------------------------------------------------------
-- Conteúdos e aprovações: nenhuma publicação sem aprovação humana registrada
-- ---------------------------------------------------------------------------
create or replace function public.guard_content_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- 'aprovado' / 'reprovado' só via registro em approvals
  if new.approval_status in ('aprovado', 'reprovado', 'alteracao_solicitada')
     and new.approval_status is distinct from old.approval_status
     and coalesce(current_setting('zigra.via_approval', true), '') <> 'on' then
    raise exception 'Aprovações só podem ser registradas pela Central de Aprovações.' using errcode = '42501';
  end if;
  -- mudança de material depois da aprovação gera nova versão e volta para revisão
  if old.approval_status = 'aprovado'
     and (new.caption is distinct from old.caption or new.file_id is distinct from old.file_id
          or new.hashtags is distinct from old.hashtags or new.format is distinct from old.format) then
    new.version := old.version + 1;
    new.approval_status := 'em_revisao_interna';
    new.approved_version := null;
    if new.publication_status in ('pronto', 'programado') then
      new.publication_status := 'nao_programado';
    end if;
  end if;
  return new;
end $$;
create trigger contents_guard before update on public.contents
  for each row execute function public.guard_content_update();

create or replace function public.guard_content_insert() returns trigger
language plpgsql as $$
begin
  if new.approval_status in ('aprovado', 'reprovado', 'alteracao_solicitada') then
    new.approval_status := 'rascunho';
  end if;
  if new.publication_status <> 'nao_programado' then
    new.publication_status := 'nao_programado';
  end if;
  return new;
end $$;
create trigger contents_guard_insert before insert on public.contents
  for each row execute function public.guard_content_insert();

create or replace function public.notify_content_sent() returns trigger
language plpgsql security definer set search_path = public as $$
declare u record;
begin
  if new.approval_status = 'aguardando_cliente' and old.approval_status is distinct from 'aguardando_cliente'
     and public.automation_enabled('aprovacao_notifica_cliente') then
    for u in select id from public.profiles where client_id = new.client_id and role = 'client' and status = 'ativo' loop
      perform public.notify(u.id, 'aprovacao_pendente', 'Conteúdo aguardando sua aprovação',
        new.theme, '/portal/aprovacoes', 'approval-' || new.id || '-v' || new.version);
    end loop;
    perform public.log_automation('aprovacao_notifica_cliente', 'sucesso', new.client_id, 'content', new.id,
      'Cliente notificado: "' || new.theme || '" (v' || new.version || ').');
  end if;
  return null;
end $$;
create trigger contents_notify after update on public.contents
  for each row execute function public.notify_content_sent();

create or replace function public.before_approval_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  c public.contents%rowtype;
  p public.creative_pieces%rowtype;
begin
  new.decided_by := auth.uid();
  new.decided_at := now();
  if new.content_id is not null then
    select * into c from public.contents where id = new.content_id;
    if not found then raise exception 'Conteúdo não encontrado.'; end if;
    new.client_id := c.client_id;
    new.version := c.version;
    if new.decision <> 'comentario' then
      if public.my_role() = 'client' and c.approval_status <> 'aguardando_cliente' then
        raise exception 'Este conteúdo não está aguardando sua aprovação.';
      end if;
      if public.my_role() <> 'client' and not public.is_manager() then
        raise exception 'Somente o cliente ou um gestor registram a decisão de aprovação.' using errcode = '42501';
      end if;
    end if;
  else
    select * into p from public.creative_pieces where id = new.piece_id;
    if not found then raise exception 'Peça não encontrada.'; end if;
    new.client_id := p.client_id;
    new.version := p.current_version;
  end if;
  return new;
end $$;
create trigger approvals_before before insert on public.approvals
  for each row execute function public.before_approval_insert();

create or replace function public.after_approval_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_owner uuid; v_label text;
begin
  if new.decision = 'comentario' then return null; end if;
  perform set_config('zigra.via_approval', 'on', true);
  if new.content_id is not null then
    update public.contents set
      approval_status = case new.decision
        when 'aprovado' then 'aprovado'::public.approval_status
        when 'reprovado' then 'reprovado'::public.approval_status
        else 'alteracao_solicitada'::public.approval_status end,
      approved_version = case when new.decision = 'aprovado' then new.version end,
      publication_status = case when new.decision = 'aprovado' then 'pronto'::public.publication_status
                                else 'nao_programado'::public.publication_status end
    where id = new.content_id
    returning owner_id, theme into v_owner, v_label;
  else
    update public.creative_pieces set
      approval_status = case new.decision
        when 'aprovado' then 'aprovado'::public.approval_status
        when 'reprovado' then 'reprovado'::public.approval_status
        else 'alteracao_solicitada'::public.approval_status end
    where id = new.piece_id
    returning owner_id, title into v_owner, v_label;
  end if;
  perform set_config('zigra.via_approval', 'off', true);

  if new.decision = 'alteracao_solicitada' and public.automation_enabled('alteracao_volta_producao') then
    perform public.log_automation('alteracao_volta_producao', 'sucesso', new.client_id,
      case when new.content_id is not null then 'content' else 'piece' end,
      coalesce(new.content_id, new.piece_id), 'Alteração solicitada: "' || v_label || '" voltou para produção.');
  end if;
  if new.decision = 'aprovado' and public.automation_enabled('aprovacao_habilita_publicacao') then
    perform public.log_automation('aprovacao_habilita_publicacao', 'sucesso', new.client_id, 'content',
      coalesce(new.content_id, new.piece_id), '"' || v_label || '" aprovado (v' || new.version || ') e liberado para publicação.');
  end if;
  perform public.notify(v_owner, 'decisao_aprovacao',
    case new.decision when 'aprovado' then 'Conteúdo aprovado'
                      when 'reprovado' then 'Conteúdo reprovado'
                      else 'Alteração solicitada' end,
    v_label, '/aprovacoes');

  insert into public.activity_log (actor_id, client_id, entity_type, entity_id, entity_label, action, details)
  values (new.decided_by, new.client_id, 'approvals', coalesce(new.content_id, new.piece_id), v_label,
          new.decision::text, jsonb_build_object('versao', new.version, 'comentario', new.comment));
  return null;
end $$;
create trigger approvals_after after insert on public.approvals
  for each row execute function public.after_approval_insert();

-- Publicação: exige aprovação registrada; automática exige autorização explícita
create or replace function public.guard_publication() returns trigger
language plpgsql security definer set search_path = public as $$
declare c public.contents%rowtype; v_approval uuid;
begin
  select * into c from public.contents where id = new.content_id;
  new.client_id := c.client_id;
  if new.status in ('pronto', 'programado', 'publicado') then
    if c.approval_status <> 'aprovado' then
      raise exception 'Conteúdo sem aprovação humana registrada não pode ser publicado.' using errcode = '42501';
    end if;
    select id into v_approval from public.approvals
      where content_id = c.id and decision = 'aprovado' and version = c.version
      order by decided_at desc limit 1;
    if v_approval is null then
      raise exception 'Aprovação da versão atual não encontrada.' using errcode = '42501';
    end if;
    new.approval_id := v_approval;
  end if;
  if new.mode = 'automatica' and not exists (
      select 1 from public.integrations
      where network = new.network and (client_id = new.client_id or client_id is null)
        and status = 'conectada' and auto_publish_authorized_at is not null) then
    raise exception 'Publicação automática exige integração conectada e autorização explícita.' using errcode = '42501';
  end if;
  if new.status = 'publicado' and new.published_at is null then new.published_at := now(); end if;
  if tg_op = 'INSERT' then new.authorized_by := auth.uid(); end if;
  return new;
end $$;
create trigger publications_guard before insert or update on public.publications
  for each row execute function public.guard_publication();

create or replace function public.sync_publication_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.contents set publication_status = new.status where id = new.content_id;
  return null;
end $$;
create trigger publications_sync after insert or update on public.publications
  for each row execute function public.sync_publication_status();

-- Campanhas: ativar ou mudar orçamento exige aprovação humana de gestor
create or replace function public.guard_campaign() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' and new.planned_budget is distinct from old.planned_budget then
    new.budget_approved_by := null;
    new.budget_approved_at := null;
    if new.status = 'ativa' then new.status := 'aguardando_aprovacao'; end if;
  end if;
  if tg_op = 'UPDATE' and new.budget_approved_at is distinct from old.budget_approved_at
     and new.budget_approved_at is not null then
    if not public.is_manager() then
      raise exception 'Somente gestores aprovam orçamento de mídia.' using errcode = '42501';
    end if;
    new.budget_approved_by := auth.uid();
  end if;
  if new.status = 'ativa' and new.budget_approved_at is null then
    raise exception 'Campanha só pode ser ativada com orçamento aprovado por um gestor.' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger campaigns_guard before insert or update on public.campaigns
  for each row execute function public.guard_campaign();

-- Versões de peças
create or replace function public.before_piece_version() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  select client_id, current_version + 1 into new.client_id, new.version
    from public.creative_pieces where id = new.piece_id;
  new.created_by := auth.uid();
  return new;
end $$;
create trigger piece_versions_before before insert on public.piece_versions
  for each row execute function public.before_piece_version();

create or replace function public.after_piece_version() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform set_config('zigra.via_approval', 'on', true);
  update public.creative_pieces set current_version = new.version, approval_status = 'em_revisao_interna'
   where id = new.piece_id;
  perform set_config('zigra.via_approval', 'off', true);
  return null;
end $$;
create trigger piece_versions_after after insert on public.piece_versions
  for each row execute function public.after_piece_version();

-- Finanças: atrasos calculados
create or replace function public.before_finance_write() returns trigger
language plpgsql as $$
begin
  if new.paid_at is not null then
    new.status := 'pago';
  elsif new.status = 'pago' then
    new.paid_at := current_date;
  elsif new.status <> 'cancelado' then
    new.status := case when new.due_date < current_date then 'atrasado'::public.finance_status
                       else 'previsto'::public.finance_status end;
  end if;
  return new;
end $$;
create trigger finance_before before insert or update on public.finance_entries
  for each row execute function public.before_finance_write();

-- ============================================================================
-- Row Level Security
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.invitations enable row level security;
alter table public.clients enable row level security;
alter table public.client_strategies enable row level security;
alter table public.services enable row level security;
alter table public.contracts enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.project_templates enable row level security;
alter table public.tasks enable row level security;
alter table public.task_collaborators enable row level security;
alter table public.files enable row level security;
alter table public.creative_pieces enable row level security;
alter table public.piece_versions enable row level security;
alter table public.contents enable row level security;
alter table public.approvals enable row level security;
alter table public.integrations enable row level security;
alter table public.publications enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_metrics enable row level security;
alter table public.performance_metrics enable row level security;
alter table public.finance_entries enable row level security;
alter table public.comments enable row level security;
alter table public.notifications enable row level security;
alter table public.automations enable row level security;
alter table public.automation_runs enable row level security;
alter table public.activity_log enable row level security;
alter table public.ai_conversations enable row level security;

-- Perfis
create policy profiles_select on public.profiles for select
  using (id = auth.uid() or public.is_staff());
create policy profiles_update_self on public.profiles for update
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

-- Convites
create policy invitations_admin on public.invitations for all
  using (public.is_admin()) with check (public.is_admin());

-- Tabelas operacionais: equipe interna lê e escreve; gestores excluem.
do $$
declare t text;
begin
  foreach t in array array[
    'clients', 'client_strategies', 'contracts', 'projects', 'project_members', 'tasks',
    'task_collaborators', 'files', 'creative_pieces', 'piece_versions', 'contents',
    'campaigns', 'campaign_metrics', 'performance_metrics', 'publications']
  loop
    execute format('create policy %I on public.%I for select using (public.is_staff())', t || '_staff_select', t);
    execute format('create policy %I on public.%I for insert with check (public.is_staff())', t || '_staff_insert', t);
    execute format('create policy %I on public.%I for update using (public.is_staff()) with check (public.is_staff())', t || '_staff_update', t);
    execute format('create policy %I on public.%I for delete using (public.is_manager())', t || '_manager_delete', t);
  end loop;
end $$;

-- Membros excluem as próprias tarefas
create policy tasks_member_delete_own on public.tasks for delete
  using (public.is_staff() and created_by = auth.uid());

-- Catálogos e configurações: todos da equipe leem, gestores alteram
create policy services_read on public.services for select using (public.is_staff());
create policy services_write on public.services for all using (public.is_manager()) with check (public.is_manager());
create policy templates_read on public.project_templates for select using (public.is_staff());
create policy templates_write on public.project_templates for all using (public.is_manager()) with check (public.is_manager());
create policy automations_read on public.automations for select using (public.is_staff());
create policy automations_write on public.automations for update using (public.is_manager()) with check (public.is_manager());
create policy automation_runs_read on public.automation_runs for select using (public.is_staff());
create policy integrations_read on public.integrations for select using (public.is_staff());
create policy integrations_write on public.integrations for all using (public.is_admin()) with check (public.is_admin());

-- Financeiro: somente gestores
create policy finance_manager on public.finance_entries for all
  using (public.is_manager()) with check (public.is_manager());

-- Aprovações: imutáveis (sem update/delete)
create policy approvals_staff_select on public.approvals for select using (public.is_staff());
create policy approvals_staff_insert on public.approvals for insert with check (public.is_staff());

-- Comentários
create policy comments_staff_select on public.comments for select using (public.is_staff());
create policy comments_staff_insert on public.comments for insert
  with check (public.is_staff() and author_id = auth.uid());
create policy comments_author_delete on public.comments for delete
  using (author_id = auth.uid() or public.is_manager());

-- Notificações: só as próprias
create policy notifications_own on public.notifications for select using (user_id = auth.uid());
create policy notifications_own_update on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy notifications_own_delete on public.notifications for delete using (user_id = auth.uid());

-- Histórico: equipe interna
create policy activity_staff on public.activity_log for select using (public.is_staff());

-- ZIGRA AI: conversas próprias
create policy ai_own on public.ai_conversations for all
  using (user_id = auth.uid() and public.is_staff()) with check (user_id = auth.uid() and public.is_staff());

-- ---------------------------------------------------------------------------
-- Portal do cliente: só os próprios dados, nunca dados internos
-- ---------------------------------------------------------------------------
create policy clients_portal on public.clients for select using (id = public.my_client_id());
create policy strategies_portal on public.client_strategies for select using (client_id = public.my_client_id());
create policy contracts_portal on public.contracts for select using (client_id = public.my_client_id());
create policy projects_portal on public.projects for select using (client_id = public.my_client_id());
create policy contents_portal on public.contents for select
  using (client_id = public.my_client_id()
         and approval_status in ('aguardando_cliente', 'alteracao_solicitada', 'aprovado', 'reprovado'));
create policy pieces_portal on public.creative_pieces for select
  using (client_id = public.my_client_id()
         and approval_status in ('aguardando_cliente', 'alteracao_solicitada', 'aprovado', 'reprovado'));
create policy piece_versions_portal on public.piece_versions for select using (client_id = public.my_client_id());
create policy publications_portal on public.publications for select using (client_id = public.my_client_id());
create policy campaigns_portal on public.campaigns for select using (client_id = public.my_client_id());
create policy campaign_metrics_portal on public.campaign_metrics for select using (client_id = public.my_client_id());
create policy performance_portal on public.performance_metrics for select using (client_id = public.my_client_id());
create policy files_portal_select on public.files for select
  using (client_id = public.my_client_id() and visible_to_client);
create policy files_portal_insert on public.files for insert
  with check (client_id = public.my_client_id() and uploaded_by = auth.uid() and visible_to_client);
create policy approvals_portal_select on public.approvals for select using (client_id = public.my_client_id());
create policy approvals_portal_insert on public.approvals for insert
  with check (public.my_role() = 'client'
              and content_id in (select id from public.contents where client_id = public.my_client_id()));
create policy comments_portal_select on public.comments for select
  using (client_id = public.my_client_id() and not internal);
create policy comments_portal_insert on public.comments for insert
  with check (client_id = public.my_client_id() and not internal and author_id = auth.uid());

-- Perfis da equipe visíveis ao cliente só com nome (via função)
create or replace function public.team_directory() returns table (id uuid, full_name text, job_title text)
language sql stable security definer set search_path = public as $$
  select id, full_name, job_title from public.profiles
  where role in ('admin', 'manager', 'member') and status = 'ativo' and auth.uid() is not null
$$;

-- ---------------------------------------------------------------------------
-- Storage: bucket privado "assets" — caminho {client_id|agencia}/{arquivo}
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit)
values ('assets', 'assets', false, 104857600)
on conflict (id) do nothing;

create policy assets_staff_all on storage.objects for all
  using (bucket_id = 'assets' and public.is_staff())
  with check (bucket_id = 'assets' and public.is_staff());

create policy assets_portal_read on storage.objects for select
  using (bucket_id = 'assets'
         and exists (select 1 from public.files f
                     where f.storage_path = storage.objects.name
                       and f.client_id = public.my_client_id() and f.visible_to_client));

create policy assets_portal_upload on storage.objects for insert
  with check (bucket_id = 'assets'
              and (storage.foldername(name))[1] = public.my_client_id()::text);

-- Realtime para notificações
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.notifications;
  end if;
end $$;
