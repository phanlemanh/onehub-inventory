-- Bản phá của hàng 18a (tests/db/khoa-ban-giao.db.test.ts): app.member_lock bỏ kiểm Quản trị sàn cuối cùng đang làm (và kiểm tự khoá, cũng là một chốt của điều ấy).
create or replace function app.member_lock(p_user_id uuid)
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
  perform pg_advisory_xact_lock(hashtext('thanh-vien:' || v_company::text));
  if app.allowed('lockMember') is distinct from 'company' then
    return 'forbidden';
  end if;
  select * into v_row from public.company_members m
   where m.company_id = v_company and m.user_id = p_user_id for update;
  if not found then
    return 'not-member';
  end if;
  if v_row.locked_at is not null then
    return 'already-locked';
  end if;
  update public.company_members m set locked_at = now(), locked_by = v_caller
   where m.company_id = v_company and m.user_id = p_user_id;
  return 'ok';
end $$;
