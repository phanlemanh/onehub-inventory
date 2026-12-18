-- Bản phá của hàng 18c (tests/db/go-thanh-vien-pha.db.test.ts): mời lại làm sống dòng nhưng để nguyên dấu khoá.
create or replace function app.member_invite(p_email text, p_name text, p_roles text[])
  returns table (status text, user_id uuid)
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_caller  uuid := identity.session_user_id();
  v_email   text := lower(btrim(p_email));
  v_user    uuid;
  v_row     public.company_members;
begin
  if app.allowed('inviteMember') is distinct from 'company' then
    return query select 'forbidden'::text, null::uuid;
    return;
  end if;
  perform pg_advisory_xact_lock(hashtext('dang-nhap:' || v_email));
  select u.id into v_user from identity.users u where u.email = v_email;
  if v_user is not null then
    select * into v_row from public.company_members m
     where m.company_id = v_company and m.user_id = v_user for update;
    if found and v_row.removed_at is null then
      return query select 'already-member'::text, null::uuid;
      return;
    end if;
    if found then
      update public.company_members m
         set name = btrim(p_name), roles = identity.canonical_roles(p_roles), invited_by = v_caller,
             invited_at = now(), removed_at = null, removed_by = null
       where m.company_id = v_company and m.user_id = v_user;
      return query select 'ok'::text, v_user;
      return;
    end if;
  end if;
  if v_user is null then
    insert into identity.users (email, name) values (v_email, btrim(p_name)) returning id into v_user;
  end if;
  insert into public.company_members (company_id, user_id, name, roles, invited_by, invited_at)
  values (v_company, v_user, btrim(p_name), identity.canonical_roles(p_roles), v_caller, now());
  return query select 'ok'::text, v_user;
end $$;
