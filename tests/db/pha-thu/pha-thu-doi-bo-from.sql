-- Bản phá của hàng 18d (tests/db/nhan-can-doi-nguoi-giu.db.test.ts): app.change_list_agent bỏ so người giữ đang thấy (p_from), bản cũ ghi đè người giữ mới.
create or replace function app.change_list_agent(p_id uuid, p_from uuid, p_to uuid)
  returns table (code text, keeper_name text)
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_to      public.company_members;
  v_status  text;
  v_keeper  uuid;
  v_name    text;
begin
  if v_company is null or v_user is null or app.allowed('changeListAgent') is distinct from 'company' then
    return query select 'forbidden'::text, null::text;
    return;
  end if;
  if p_to is not null then
    select * into v_to from public.company_members m
     where m.company_id = v_company and m.user_id = p_to
       for share;
    if not found then
      return query select 'not-member'::text, null::text;
      return;
    end if;
    if v_to.locked_at is not null then
      return query select 'recipient-locked'::text, null::text;
      return;
    end if;
    if not ('ListAgent' = any (v_to.roles)) then
      return query select 'recipient-not-list-agent'::text, null::text;
      return;
    end if;
  end if;
  select l.standard_status, l.list_agent_user_id into v_status, v_keeper
    from public.listings l
   where l.id = p_id and l.company_id = v_company and l.removed_at is null
     for update;
  if not found then
    return query select 'not-found'::text, null::text;
    return;
  end if;
  select m.name into v_name from public.company_members m
   where m.company_id = v_company and m.user_id = v_keeper;
  if v_status in ('Closed', 'Withdrawn') then
    return query select 'closed'::text, null::text;
    return;
  end if;
  if v_keeper is not distinct from p_to then
    return query select 'ok'::text, v_name;
    return;
  end if;
  update public.listings l
     set list_agent_user_id = p_to, list_agent_full_name = v_to.name, version = l.version + 1, updated_at = now()
   where l.id = p_id and l.company_id = v_company;
  return query select 'ok'::text, v_to.name;
end $$;
