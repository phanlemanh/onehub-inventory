-- Bản phá của hàng 18d (tests/db/nhan-can-doi-nguoi-giu.db.test.ts): app.claim_listing đọc người giữ không khoá dòng, chờ 0,2 giây, rồi update không điều kiện người giữ.
create or replace function app.claim_listing(p_id uuid)
  returns table (code text, keeper_name text)
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
#variable_conflict use_column
declare
  v_company uuid := app.current_company_id();
  v_user    uuid := identity.session_user_id();
  v_scope   text := app.allowed('claimListing');
  v_member  public.company_members;
  v_status  text;
  v_keeper  uuid;
  v_name    text;
begin
  if v_company is null or v_user is null or v_scope is null then
    return query select 'forbidden'::text, null::text;
    return;
  end if;
  select * into v_member from public.company_members m
   where m.company_id = v_company and m.user_id = v_user;
  if not found or v_member.locked_at is not null or not ('ListAgent' = any (v_member.roles)) then
    return query select 'forbidden'::text, null::text;
    return;
  end if;
  select l.standard_status, l.list_agent_user_id into v_status, v_keeper
    from public.listings l
   where l.id = p_id and l.company_id = v_company and l.removed_at is null;
  if not found then
    return query select 'not-found'::text, null::text;
    return;
  end if;
  select m.name into v_name from public.company_members m
   where m.company_id = v_company and m.user_id = v_keeper;
  if v_keeper is not null then
    return query select 'taken'::text, v_name;
    return;
  end if;
  if v_status in ('Closed', 'Withdrawn') then
    return query select 'closed'::text, null::text;
    return;
  end if;
  perform pg_sleep(0.2);
  update public.listings l
     set list_agent_user_id = v_user, list_agent_full_name = v_member.name, version = l.version + 1,
         updated_at = now()
   where l.id = p_id and l.company_id = v_company;
  return query select 'ok'::text, v_member.name;
end $$;
