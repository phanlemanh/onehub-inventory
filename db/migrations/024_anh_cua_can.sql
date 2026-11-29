-- 024_anh_cua_can.sql · Ảnh của căn (UnitPhoto, hàng 15, hồ sơ anh-va-san-sang-ban; quyết định 0059). Ảnh thuộc căn
-- của sàn (Hỏi-6): căn danh mục (upi) hay căn chờ khớp, đúng một trong hai; hai ngăn Gửi được · Nội bộ, một ảnh bìa.
-- Có company_id, luật theo dòng ép buộc (SP-1). Ai thấy ngăn Nội bộ do MỘT hàm quyết (app.can_see_unit_internal); ai
-- sửa ảnh do một hàm (app.can_change_unit_photos). Cả hai chạy bằng quyền người gọi, không security definer: luật theo
-- dòng của listings vẫn quyết người gọi thấy lần chào nào. Vai ứng dụng chạy đúng hai hàm này, mỗi hàm một cửa của bảng quyền. Byte ở bảng unit_photo_files cho máy dev, CI và lượt chấm;
-- bản thật giữ byte ở Supabase Storage (Hỏi-1), bảng ấy khi đó trống.
-- Phụ thuộc mức cơ sở dữ liệu (ghi ở architecture/modules.yaml và 0059): trigger của mô-đun lần chào trên bảng
-- company_pending_units của mô-đun cấu hình sàn, để ảnh của căn chờ khớp đi theo khi khớp. Không mã nào của cấu hình sàn
-- gọi sang mô-đun lần chào.

-- 1. Ai thấy ngăn Nội bộ (design §3): Trưởng nhóm (viewInternalPhotos toàn sàn), hay Đầu chủ đang giữ căn (của tôi):
--    người giữ lần chào đang mở của sàn trên căn ấy (mỗi căn một lần chào đang mở mỗi sàn). Căn chưa ai giữ hay lần chào
--    mới nhất đã đóng: chỉ Trưởng nhóm. Đổi người giữ thì người cũ mất Nội bộ ngay lần đọc kế. Người giữ đọc dưới luật
--    theo dòng của người gọi (viewListings toàn sàn cho cả bốn vai, hàng 10).
create function app.can_see_unit_internal(p_company uuid, p_upi text, p_pending uuid) returns boolean
  language plpgsql stable
  set search_path = pg_catalog, public, pg_temp
as $$
begin
  if p_company is distinct from app.current_company_id() then return false; end if;
  case app.allowed('viewInternalPhotos')
    when 'company' then return true;
    when 'own' then
      return exists (
        select 1 from listings l
          left join listing_units lu on lu.listing_id = l.id and lu.open and lu.upi = p_upi
          left join listing_pending_units lp on lp.listing_id = l.id and lp.open and lp.pending_unit_id = p_pending
         where l.company_id = p_company and (lu.listing_id is not null or lp.listing_id is not null)
           and l.list_agent_user_id::text = current_setting('app.user_id', true));
    else return false;
  end case;
end $$;
revoke all on function app.can_see_unit_internal(uuid, text, uuid) from public;
grant execute on function app.can_see_unit_internal(uuid, text, uuid) to quy_hang_app;

-- 2. Ai sửa ảnh của một ngăn (tải, gỡ, đặt bìa, chuyển ngăn): Trưởng nhóm; Đầu chủ giữ căn ở cả hai ngăn; căn chưa ai
--    giữ thì Đầu chủ nào cũng sửa ngăn Gửi được, như own scope của activateListing (phản biện P0-2b). Người giữ đọc như ở
--    mục 1.
create function app.can_change_unit_photos(p_company uuid, p_upi text, p_pending uuid, p_drawer text) returns boolean
  language plpgsql stable
  set search_path = pg_catalog, public, pg_temp
as $$
declare
  v_keeper uuid;
  v_open boolean;
begin
  if p_company is distinct from app.current_company_id() then return false; end if;
  case app.allowed('manageUnitPhotos')
    when 'company' then return true;
    when 'own' then
      select true, l.list_agent_user_id into v_open, v_keeper
        from listings l
        left join listing_units lu on lu.listing_id = l.id and lu.open and lu.upi = p_upi
        left join listing_pending_units lp on lp.listing_id = l.id and lp.open and lp.pending_unit_id = p_pending
       where l.company_id = p_company and (lu.listing_id is not null or lp.listing_id is not null)
       limit 1;
      return v_keeper::text = current_setting('app.user_id', true)
          or (v_keeper is null and p_drawer = 'Sendable');
    else return false;
  end case;
end $$;
revoke all on function app.can_change_unit_photos(uuid, text, uuid, text) from public;
grant execute on function app.can_change_unit_photos(uuid, text, uuid, text) to quy_hang_app;

-- 3. Bảng ảnh. Thứ tự theo lúc tải (seq tăng dần); một ảnh bìa mỗi căn, chỉ ở ngăn Gửi được, không tính ảnh đã gỡ. Gỡ là
--    giữ dòng kèm người và lúc gỡ (Hỏi-7); byte xoá hẳn ở bảng byte hay ở kho ảnh.
create sequence unit_photos_seq;
grant usage on sequence unit_photos_seq to quy_hang_app;

create table unit_photos (
  id              uuid primary key default gen_random_uuid(),
  company_id      uuid not null references companies (id),
  upi             text references catalog_units (upi),
  pending_unit_id uuid references company_pending_units (id),
  drawer          text not null check (drawer in ('Sendable', 'Internal')),
  seq             bigint not null default nextval('unit_photos_seq'),
  is_cover        boolean not null default false,
  mime            text not null check (mime in ('image/jpeg', 'image/png', 'image/webp')),
  width           integer not null check (width between 1 and 8192),
  height          integer not null check (height between 1 and 8192),
  bytes           integer not null check (bytes between 1 and 4718592),
  uploaded_by     uuid not null,
  uploaded_at     timestamptz not null default now(),
  removed_by      uuid,
  removed_at      timestamptz,
  constraint unit_photos_one_unit check ((upi is null) <> (pending_unit_id is null)),
  constraint unit_photos_cover_sendable check (not is_cover or drawer = 'Sendable'),
  constraint unit_photos_removed_named check ((removed_by is null) = (removed_at is null)),
  constraint unit_photos_removed_not_cover check (removed_at is null or not is_cover),
  constraint unit_photos_id_company unique (id, company_id)
);
create unique index unit_photos_one_cover_upi on unit_photos (company_id, upi)
  where is_cover and removed_at is null and upi is not null;
create unique index unit_photos_one_cover_pending on unit_photos (company_id, pending_unit_id)
  where is_cover and removed_at is null and pending_unit_id is not null;
create index unit_photos_unit_upi on unit_photos (company_id, upi, seq) where upi is not null;
create index unit_photos_unit_pending on unit_photos (company_id, pending_unit_id, seq) where pending_unit_id is not null;

-- 4. Byte của ảnh trên máy dev, CI và lượt chấm: bản gốc và bản nhẹ. Gỡ ảnh xoá cả hai dòng.
create table unit_photo_files (
  photo_id   uuid not null,
  company_id uuid not null references companies (id),
  size       text not null check (size in ('original', 'thumb')),
  data       bytea not null check (octet_length(data) between 1 and 4718592),
  primary key (photo_id, size),
  constraint unit_photo_files_photo foreign key (photo_id, company_id) references unit_photos (id, company_id)
);

-- 5. Luật theo sàn, như mọi bảng của sàn.
alter table unit_photos enable row level security;
alter table unit_photos force row level security;
create policy unit_photos_read on unit_photos for select
  using (company_id = app.current_company_id());
create policy unit_photos_insert on unit_photos for insert
  with check (company_id = app.current_company_id());
create policy unit_photos_update on unit_photos for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());

alter table unit_photo_files enable row level security;
alter table unit_photo_files force row level security;
create policy unit_photo_files_read on unit_photo_files for select
  using (company_id = app.current_company_id());
create policy unit_photo_files_insert on unit_photo_files for insert
  with check (company_id = app.current_company_id());
create policy unit_photo_files_delete on unit_photo_files for delete
  using (company_id = app.current_company_id());

-- Vai ứng dụng: đọc, thêm, sửa dòng ảnh (gỡ là sửa: dòng ở lại); thêm, đọc, xoá byte. Không xoá dòng ảnh.
revoke all on unit_photos, unit_photo_files from public;
grant select, insert, update on unit_photos to quy_hang_app;
grant select, insert, delete on unit_photo_files to quy_hang_app;

-- 6. Bảng quyền (hàng 9a): ba thao tác của hàng này, chép từ ontology/actions.yaml (chủ kho duyệt ở Cổng Phạm vi,
--    2026-11-29, Hỏi-3).
insert into app.permissions (action, role, scope) values
  ('viewUnitPhotos', 'ListAgent', 'company'),
  ('viewUnitPhotos', 'BuyerAgent', 'company'),
  ('viewUnitPhotos', 'TeamLead', 'company'),
  ('viewUnitPhotos', 'CompanyAdmin', 'company'),
  ('viewInternalPhotos', 'ListAgent', 'own'),
  ('viewInternalPhotos', 'TeamLead', 'company'),
  ('manageUnitPhotos', 'ListAgent', 'own'),
  ('manageUnitPhotos', 'TeamLead', 'company');

-- 7. Luật thu hẹp. Đọc: viewUnitPhotos, và ngăn Nội bộ chỉ khi app.can_see_unit_internal cho — chặn ở dữ liệu, không chỉ
--    ẩn trên màn (chủ kho 27/11). Thêm, sửa: app.can_change_unit_photos cho ngăn cũ (using) và ngăn mới (with check), nên
--    chuyển ngăn cần quyền ở cả hai ngăn. Một ảnh thêm vào căn chờ khớp chỉ khi căn chờ ấy là của sàn (luật theo dòng của
--    company_pending_units quyết). Khi khớp căn, trigger ở mục 8 dời ảnh của đúng căn chờ đang khớp: cờ app.photo_match
--    chỉ đặt trong câu lệnh của trigger, và chỉ mở dòng của căn chờ ấy và căn đích của nó.
create policy unit_photos_read_by_permission on unit_photos as restrictive for select
  using (
    app.allowed('viewUnitPhotos') is not null
    and (drawer = 'Sendable'
         or app.can_see_unit_internal(company_id, upi, pending_unit_id)
         or (pending_unit_id)::text = current_setting('app.photo_match', true)
         or upi = (select u.upi from company_pending_units mp join catalog_units u on u.unit_key = mp.unit_key
                where mp.id::text = nullif(current_setting('app.photo_match', true), ''))));
create policy unit_photos_insert_by_permission on unit_photos as restrictive for insert
  with check (
    app.can_change_unit_photos(company_id, upi, pending_unit_id, drawer)
    and (pending_unit_id is null
         or exists (select 1 from company_pending_units p where p.id = unit_photos.pending_unit_id)));
create policy unit_photos_update_by_permission on unit_photos as restrictive for update
  using (
    app.can_change_unit_photos(company_id, upi, pending_unit_id, drawer)
    or (pending_unit_id)::text = current_setting('app.photo_match', true))
  with check (
    app.can_change_unit_photos(company_id, upi, pending_unit_id, drawer)
    or (pending_unit_id is null and upi = (select u.upi from company_pending_units mp join catalog_units u on u.unit_key = mp.unit_key
                where mp.id::text = nullif(current_setting('app.photo_match', true), ''))));
-- Byte theo dòng ảnh: thấy byte khi thấy dòng ảnh còn hiện (luật đọc của unit_photos áp trong câu con); thêm, xoá byte khi
-- được sửa ngăn của ảnh ấy.
create policy unit_photo_files_read_by_permission on unit_photo_files as restrictive for select
  using (exists (select 1 from unit_photos p
                  where p.id = unit_photo_files.photo_id and p.removed_at is null));
create policy unit_photo_files_insert_by_permission on unit_photo_files as restrictive for insert
  with check (exists (select 1 from unit_photos p
                       where p.id = unit_photo_files.photo_id and p.removed_at is null
                         and app.can_change_unit_photos(p.company_id, p.upi, p.pending_unit_id, p.drawer)));
create policy unit_photo_files_delete_by_permission on unit_photo_files as restrictive for delete
  using (exists (select 1 from unit_photos p
                  where p.id = unit_photo_files.photo_id
                    and app.can_change_unit_photos(p.company_id, p.upi, p.pending_unit_id, p.drawer)));

-- 8. Ảnh đi theo khi khớp căn (design §1): căn chờ của sàn được khớp vào căn danh mục thì mọi ảnh còn hiện của nó dời sang
--    căn ấy, nối sau ảnh của căn đích theo thứ tự cũ; căn đích đã có ảnh bìa thì giữ bìa của nó; vượt 30 ảnh vẫn giữ đủ.
--    Chạy bằng quyền người gọi trong cùng giao dịch khớp: luật theo sàn vẫn chỉ cho chạm dòng của sàn người gọi. Hoàn tác
--    lần nhập sau khi khớp không dời ảnh về: ảnh đã là của căn danh mục.
create function app.unit_photos_follow_match() returns trigger
  language plpgsql
  set search_path = pg_catalog, public, pg_temp
as $f$
declare
  v_upi text;
  v_has_cover boolean;
begin
  select u.upi into v_upi from catalog_units u where u.unit_key = new.unit_key;
  if v_upi is null then return new; end if;
  perform set_config('app.photo_match', new.id::text, true);
  select exists (select 1 from unit_photos p
                  where p.company_id = new.company_id and p.upi = v_upi
                    and p.is_cover and p.removed_at is null)
    into v_has_cover;
  update unit_photos p
     set upi = v_upi,
         pending_unit_id = null,
         is_cover = p.is_cover and not v_has_cover,
         seq = m.next_seq
    from (select x.id, nextval('unit_photos_seq') as next_seq
            from (select id from unit_photos
                   where company_id = new.company_id and pending_unit_id = new.id
                   order by seq) x) m
   where p.id = m.id;
  perform set_config('app.photo_match', '', true);
  return new;
end $f$;
revoke all on function app.unit_photos_follow_match() from public;
create trigger unit_photos_follow_match after update of matched_at on company_pending_units
  for each row when (old.matched_at is null and new.matched_at is not null)
  execute function app.unit_photos_follow_match();
