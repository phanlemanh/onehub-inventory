-- Bản phá của hàng 18c (tests/db/go-thanh-vien-pha.db.test.ts): gỡ không lọc theo sàn của phiên.
create or replace function app.member_remove(p_user_id uuid)
  returns text
  language plpgsql security definer
  set search_path = pg_catalog, pg_temp
as $$
declare
  v_company uuid := app.current_company_id();
  v_caller  uuid := identity.session_user_id();
  v_row     public.company_members;
begin
  if v_company is null then
    return 'forbidden';
  end if;
  if app.allowed('removeMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('removeMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  select * into v_row from public.company_members m
   where m.user_id = p_user_id and m.removed_at is null order by m.locked_at nulls last limit 1 for update;
  if not found or v_row.removed_at is not null then
    return 'not-member';
  end if;
  if p_user_id = v_caller then
    return 'self';
  end if;
  if v_row.locked_at is null then
    return 'not-locked';
  end if;
  if exists (select from public.listings l
              where l.company_id = v_company and l.list_agent_user_id = p_user_id and l.removed_at is null)
     or exists (select from public.contacts c
                 where c.company_id = v_company and c.owner_member = p_user_id and c.removed_at is null
                   and c.merged_into is null) then
    return 'still-holds';
  end if;
  update public.company_members m set removed_at = now(), removed_by = v_caller
   where m.company_id = v_row.company_id and m.user_id = p_user_id;
  return 'ok';
end $$;
