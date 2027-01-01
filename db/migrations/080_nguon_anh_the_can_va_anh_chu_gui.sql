-- 080_nguon_anh_the_can_va_anh_chu_gui.sql · Ảnh của căn biết nó đến từ đâu, và xoá hẳn được theo nguồn (hàng ZL-7, hồ sơ
-- the-can-va-anh-chu-gui; _acceptance/the-can-va-anh-chu-gui/design.md; số migration do giám sát cấp, G-1912-668).
-- `source_key` là một mã ngẫu nhiên của dòng tin mà ảnh được lấy từ đó: phần ảnh không biết gì thêm về Hộp thư. Trong một
-- căn, một nguồn có nhiều nhất một ảnh đang dùng. `erased_at` là dấu ảnh bị xoá theo yêu cầu của người đã gửi: không hoàn
-- tác được, byte dọn ngay ở lượt dọn đầu tiên, không chờ 30 ngày.
-- Hai hàm đặc quyền dưới đây chủ kho cho ở Cổng Kế hoạch 25/12, từng hàm một (the-can-va-anh-chu-gui#d-20261225T001345Z-54).

-- 1. Nguồn của ảnh và dấu xoá hẳn.
alter table listing_photos
  add column source_key uuid,
  add column erased_at timestamptz,
  add constraint listing_photos_erased check (erased_at is null or removed_at is not null);
create unique index listing_photos_one_source on listing_photos (listing_id, source_key)
  where source_key is not null and removed_at is null;
create index listing_photos_source_idx on listing_photos (company_id, source_key) where source_key is not null;

-- 2. Hàm 1b: xoá hẳn ảnh của những nguồn này trong một sàn, ở mọi căn. Ảnh Nội bộ đang dùng, và ảnh đã gỡ của cả hai
--    ngăn, thành ảnh đã xoá hẳn; ảnh Gửi được đang dùng ở lại nguyên. Ảnh trong căn đã xoá (044) không ai dùng nữa và
--    không màn nào gỡ được, nên mất hẳn dù ở ngăn nào. Ảnh nào cũng quên nguồn của nó. Không vai nào gọi được: chỉ trigger
--    cùng chủ của migration sau gọi. Khoá dòng theo mã trước khi sửa, cùng thứ tự với máy chủ ảnh (lockedActivePhoto,
--    photos-server.ts), nên hai bên chờ nhau chứ không khoá chéo.
create function app.erase_photos_by_source(p_company uuid, p_keys uuid[], p_by uuid) returns void
  language plpgsql volatile security definer
  set search_path = pg_catalog, pg_temp
as $$
begin
  perform 1 from public.listing_photos p
    where p.company_id = p_company and p.source_key = any (p_keys)
    order by p.id for update;
  update public.listing_photos p
     set source_key = null,
         removed_at = case when p.permission = 'Public' and p.removed_at is null and l.removed_at is null then null
                           else coalesce(p.removed_at, now()) end,
         removed_by = case when p.permission = 'Public' and p.removed_at is null and l.removed_at is null then null
                           else coalesce(p.removed_by, p_by, p.added_by) end,
         erased_at  = case when p.permission = 'Public' and p.removed_at is null and l.removed_at is null then null
                           else coalesce(p.erased_at, now()) end
    from public.listings l
   where p.company_id = p_company and p.source_key = any (p_keys)
     and l.id = p.listing_id and l.company_id = p.company_id;
end $$;

-- 3. Hàm 1a: ảnh của những nguồn này đang dùng ở căn nào, trừ căn đã xoá, của sàn trong phiên. Mã căn chỉ có khi
--    chính người gọi giữ căn ấy; ở căn của người khác thì chỉ biết là có. Không tên, không số, không giá.
create function app.photos_by_source(p_keys uuid[]) returns table (source_key uuid, listing_id uuid)
  language sql stable security definer
  set search_path = pg_catalog, pg_temp
as $$
  select p.source_key,
         case when l.list_agent_user_id::text = current_setting('app.user_id', true) then p.listing_id end
    from public.listing_photos p
    join public.listings l on l.id = p.listing_id and l.company_id = p.company_id and l.removed_at is null
   where p.company_id = app.current_company_id() and p.source_key = any (p_keys) and p.removed_at is null
$$;

-- 4. Vai danh tính đọc và ghi đúng các cột hai hàm cần, và là chủ của hai hàm.
grant select (id, company_id, listing_id, permission, source_key, removed_at, removed_by, added_by, erased_at),
      update (source_key, removed_at, removed_by, erased_at) on listing_photos to quy_hang_identity;
grant create on schema app to quy_hang_identity;
alter function app.erase_photos_by_source(uuid, uuid[], uuid) owner to quy_hang_identity;
alter function app.photos_by_source(uuid[]) owner to quy_hang_identity;
revoke create on schema app from quy_hang_identity;
revoke all on function app.erase_photos_by_source(uuid, uuid[], uuid) from public;
revoke all on function app.photos_by_source(uuid[]) from public;
grant execute on function app.photos_by_source(uuid[]) to quy_hang_app;

-- 5. Ba vai của Supabase không gọi được hai hàm mới.
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.erase_photos_by_source(uuid, uuid[], uuid) from %I', r);
      execute format('revoke all on function app.photos_by_source(uuid[]) from %I', r);
    end if;
  end loop;
end $$;
