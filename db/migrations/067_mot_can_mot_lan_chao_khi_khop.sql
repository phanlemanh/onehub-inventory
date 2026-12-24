-- 067_mot_can_mot_lan_chao_khi_khop.sql · Căn chờ khớp không vào một căn danh mục đang có lần chào mở (hàng NT-D, quyết định 0092).
-- Luật «một căn một lần chào mở» là hai chỉ mục riêng (013: căn danh mục, 015: căn chờ), nên một căn chờ khớp vào căn đang
-- chào thì không chỉ mục nào thấy. Hai hàm chỉ đọc, chạy bằng quyền người gọi (luật theo dòng vẫn áp), cho module
-- company-config hỏi lần chào mà không đọc bảng của module listings. Chạy hai lần không đổi gì.

-- Căn danh mục nào trong số này đang có lần chào mở của sàn: đứng thẳng trên căn, hoặc trên căn chờ đã khớp vào căn ấy.
create or replace function app.catalog_units_on_offer(p_units text[]) returns setof text
  language sql stable security invoker set search_path = public, pg_temp as $f$
    select c.unit_key from listing_units u join catalog_units c on c.upi = u.upi
     where u.open and c.unit_key = any(p_units)
    union
    select p.unit_key from company_pending_units p
      join listing_pending_units l on l.pending_unit_id = p.id
     where l.open and p.unit_key = any(p_units)
$f$;
-- Căn chờ nào trong số này đang có lần chào mở đứng trên nó.
create or replace function app.pending_units_on_offer(p_ids uuid[]) returns setof uuid
  language sql stable security invoker set search_path = public, pg_temp as $f$
    select distinct l.pending_unit_id from listing_pending_units l
     where l.open and l.pending_unit_id = any(p_ids)
$f$;
revoke all on function app.catalog_units_on_offer(text[]) from public;
revoke all on function app.pending_units_on_offer(uuid[]) from public;
grant execute on function app.catalog_units_on_offer(text[]) to quy_hang_app;
grant execute on function app.pending_units_on_offer(uuid[]) to quy_hang_app;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.catalog_units_on_offer(text[]) from %I', r);
      execute format('revoke all on function app.pending_units_on_offer(uuid[]) from %I', r);
    end if;
  end loop;
end $$;
