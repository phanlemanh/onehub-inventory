-- Bản phá của hàng 18a (tests/db/khoa-ban-giao.db.test.ts): app.allowed đọc vai thẳng từ dòng thành viên của sàn đặt trong phiên, không xét locked_at.
create or replace function app.allowed(p_action text) returns text
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
  select case max(case p.scope when 'company' then 2 when 'own' then 1 end) when 2 then 'company' when 1 then 'own' end
    from app.permissions p
   where p.action = p_action
     and p.role = any (coalesce((select m.roles from public.company_members m
                                  where m.company_id = nullif(current_setting('app.company_id', true), '')::uuid
                                    and (m.user_id)::text = current_setting('app.user_id', true)), '{}'));
$$;
