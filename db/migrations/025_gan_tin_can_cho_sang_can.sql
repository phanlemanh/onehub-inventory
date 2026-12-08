-- Hàng 12 (them-can, AC-8, quyết định 0063; giám sát duyệt G-2911-134): một lần chào trên căn chờ khớp của sàn gắn được
-- sang một căn của Danh mục. Liên kết căn chờ ĐÓNG và đánh dấu đã chuyển (moved_at), căn chờ còn nguyên; lần chào có
-- liên kết căn mới. Chạy bằng quyền người gọi, không hàm đặc quyền: người có updateListing toàn sàn (bảng quyền đã ký,
-- 013) đánh dấu được dòng căn chờ và thêm liên kết căn cho đúng lần chào đã chuyển. Dòng chưa chuyển giữ nguyên luật cũ
-- của 015: một lần chào không thể vừa trên căn Danh mục vừa trên căn chờ chưa chuyển. Chạy hai lần không đổi gì thêm.

-- 1. Cột đánh dấu: dòng đã chuyển là dòng đã đóng, và chuyển một lần, không chuyển lại.
alter table listing_pending_units add column if not exists moved_at timestamptz;
do $$
begin
  if not exists (select from pg_constraint where conname = 'listing_pending_units_moved_closed') then
    alter table listing_pending_units
      add constraint listing_pending_units_moved_closed check (moved_at is null or not open);
  end if;
end $$;

create or replace function app.listing_pending_moved_once() returns trigger language plpgsql as $f$
begin
  if old.moved_at is not null and new.moved_at is distinct from old.moved_at then
    raise exception 'listing_pending_moved_once: listing % already moved off its pending unit', old.listing_id
      using errcode = '23514';
  end if;
  return new;
end $f$;
revoke all on function app.listing_pending_moved_once() from public;
drop trigger if exists listing_pending_moved_once on listing_pending_units;
create trigger listing_pending_moved_once before update of moved_at on listing_pending_units
  for each row execute function app.listing_pending_moved_once();

-- 2. Mỗi lần chào đúng một liên kết căn ĐANG DÙNG (thay thân hàm của 015): dòng căn chờ đã chuyển không tính.
create or replace function app.listing_one_unit_link() returns trigger language plpgsql as $f$
begin
  if tg_table_name = 'listing_units'
     and exists (select from listing_pending_units p where p.listing_id = new.listing_id and p.moved_at is null) then
    raise exception 'listing_one_unit_link: listing % already sits on a pending unit', new.listing_id
      using errcode = '23514';
  end if;
  if tg_table_name = 'listing_pending_units'
     and exists (select from listing_units u where u.listing_id = new.listing_id) then
    raise exception 'listing_one_unit_link: listing % already sits on a catalog unit', new.listing_id
      using errcode = '23514';
  end if;
  return new;
end $f$;

-- 3. Cột `open` theo trạng thái (thay thân hàm của 015): đổi trạng thái không mở lại dòng căn chờ đã chuyển.
create or replace function app.listing_pending_open_sync() returns trigger language plpgsql as $f$
begin
  update listing_pending_units
     set open = new.standard_status in ('Incomplete', 'Active', 'Pending', 'Hold')
   where listing_id = new.id
     and moved_at is null
     and open is distinct from (new.standard_status in ('Incomplete', 'Active', 'Pending', 'Hold'));
  return new;
end $f$;

-- 4. Vai ứng dụng đánh dấu được dòng đã chuyển; luật theo dòng của 015 (updateListing toàn sàn) vẫn giữ lệnh sửa.
grant update (moved_at) on listing_pending_units to quy_hang_app;

-- 5. Thêm liên kết căn (thay luật của 019): như cũ, hoặc khi người có updateListing toàn sàn gắn một lần chào vừa rời
--    căn chờ — chỉ lần chào có dòng căn chờ đã chuyển, và khoá chính listing_units chỉ cho một dòng.
drop policy if exists listing_units_insert_by_permission on listing_units;
create policy listing_units_insert_by_permission on listing_units as restrictive for insert
  with check (app.allowed('createListing') = 'company'
              or (app.allowed('createListing') = 'own'
                  and exists (select from listings l
                               where l.id = listing_units.listing_id
                                 and (l.list_agent_user_id)::text = current_setting('app.user_id', true)))
              or (app.allowed('updateListing') = 'company'
                  and exists (select from listing_pending_units p
                               where p.listing_id = listing_units.listing_id and p.moved_at is not null)));
