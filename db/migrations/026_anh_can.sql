-- 026_anh_can.sql · Ảnh của lần chào (hàng 15, hồ sơ anh-va-san-sang-ban; trang quyết định 0064): bảng `listing_photos`
-- (dòng ảnh theo RESO Media, ngăn Public «Gửi được» và Private «Nội bộ»), bảng `photo_bytes` (byte hai bản lớn, nhỏ cho
-- máy dev, CI và lượt chấm; bản thử và bản thật giữ byte ở kho tệp riêng tư `anh-can`), bốn thao tác addListingPhoto,
-- updateListingPhoto, removeListingPhoto và viewInternalPhotos chuyển live. Mọi bảng mới có company_id, luật theo dòng
-- bật và ép (SP-1); ảnh Nội bộ chỉ người giữ căn và trưởng nhóm đọc được, ngay ở luật theo dòng (AC-7). Luật ảnh (loại,
-- cỡ, số, gỡ thông tin ẩn) ở src/modules/listings/; ở đây giữ luật dữ liệu và quyền. Cần app.listing_kept_by_me (022).

-- 1. Dòng ảnh. Không giữ bản gốc: chỉ loại, cỡ hai bản và số byte đã lưu. Gỡ thì giữ dấu ai, lúc nào; byte xoá hẳn sau
--    30 ngày thì giữ dấu purged_at, dòng còn lại.
create table listing_photos (
  id           uuid primary key default gen_random_uuid(),
  company_id   uuid not null references companies (id),
  listing_id   uuid not null,
  permission   text not null check (permission in ('Public', 'Private')),
  is_cover     boolean not null default false,
  mime_type    text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  width        integer not null check (width > 0),
  height       integer not null check (height > 0),
  thumb_width  integer not null check (thumb_width > 0),
  thumb_height integer not null check (thumb_height > 0),
  full_bytes   integer not null check (full_bytes between 1 and 4194304),
  thumb_bytes  integer not null check (thumb_bytes between 1 and 4194304),
  added_by     uuid not null,
  added_at     timestamptz not null default now(),
  removed_by   uuid,
  removed_at   timestamptz,
  purged_at    timestamptz,
  -- Ảnh và lần chào cùng một sàn (luật photo-same-company).
  constraint listing_photos_listing foreign key (listing_id, company_id) references listings (id, company_id),
  -- Ảnh Nội bộ không bao giờ là bìa (luật photo-cover-public-only).
  constraint listing_photos_cover_public check (not is_cover or permission = 'Public'),
  constraint listing_photos_removed check ((removed_at is null) = (removed_by is null)),
  constraint listing_photos_purged check (purged_at is null or removed_at is not null),
  constraint listing_photos_id_company unique (id, company_id)
);
-- Mỗi lần chào tối đa một bìa còn hiệu lực; chỉ mục duy nhất chặn được cả hai giao dịch chạy đua (Review Focus 1).
create unique index listing_photos_one_cover on listing_photos (listing_id) where is_cover and removed_at is null;
create index listing_photos_listing_idx on listing_photos (listing_id) where removed_at is null;
create index listing_photos_purge_idx on listing_photos (company_id, removed_at)
  where removed_at is not null and purged_at is null;

-- 2. Byte ảnh (bản Postgres của PhotoStore). Ràng buộc về dòng ảnh kiểm lúc giao dịch kết thúc: máy chủ ghi byte trước,
--    ghi dòng sau, trong cùng giao dịch; byte không có dòng ảnh cùng sàn thì giao dịch không thành.
create table photo_bytes (
  company_id uuid not null references companies (id),
  photo_id   uuid not null,
  variant    text not null check (variant in ('full', 'thumb')),
  bytes      bytea not null,
  primary key (photo_id, variant),
  constraint photo_bytes_photo foreign key (photo_id, company_id) references listing_photos (id, company_id)
    on delete cascade deferrable initially deferred
);

-- 3. Luật theo sàn, như mọi bảng của sàn.
alter table listing_photos enable row level security;
alter table listing_photos force row level security;
create policy listing_photos_read on listing_photos for select
  using (company_id = app.current_company_id());
create policy listing_photos_insert on listing_photos for insert
  with check (company_id = app.current_company_id());
create policy listing_photos_update on listing_photos for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());

alter table photo_bytes enable row level security;
alter table photo_bytes force row level security;
create policy photo_bytes_read on photo_bytes for select
  using (company_id = app.current_company_id());
create policy photo_bytes_insert on photo_bytes for insert
  with check (company_id = app.current_company_id());
create policy photo_bytes_delete on photo_bytes for delete
  using (company_id = app.current_company_id());

-- 4. Vai ứng dụng: đọc, thêm, sửa dòng ảnh (gỡ là sửa: dấu removed_*); đọc, thêm, xoá byte. Không xoá dòng ảnh, không
--    sửa byte.
revoke all on listing_photos, photo_bytes from public;
grant select, insert, update on listing_photos to quy_hang_app;
grant select, insert, delete on photo_bytes to quy_hang_app;

-- 5. Bảng quyền: chép từ ontology/actions.yaml (chủ kho duyệt hồ sơ 05/12/2026, Hỏi-7: Đầu chủ của mình — căn mình giữ,
--    Trưởng nhóm toàn sàn; Đầu khách và Quản trị sàn không). Quản ảnh là ba thao tác cùng phạm vi (giám sát quyết 05/12,
--    chủ kho thấy ở Cổng Bằng chứng): thêm, đổi (bìa, ngăn), xoá (gỡ, hoàn tác, dọn byte).
insert into app.permissions (action, role, scope) values
  ('addListingPhoto', 'ListAgent', 'own'),
  ('addListingPhoto', 'TeamLead', 'company'),
  ('updateListingPhoto', 'ListAgent', 'own'),
  ('updateListingPhoto', 'TeamLead', 'company'),
  ('removeListingPhoto', 'ListAgent', 'own'),
  ('removeListingPhoto', 'TeamLead', 'company'),
  ('viewInternalPhotos', 'ListAgent', 'own'),
  ('viewInternalPhotos', 'TeamLead', 'company');

-- 6. Luật thu hẹp. Đọc ảnh Gửi được với viewListings; ảnh Nội bộ với viewInternalPhotos. «Của mình» là căn mình giữ:
--    app.listing_kept_by_me của migration 022. Thêm ảnh với addListingPhoto. Sửa dòng ảnh với updateListingPhoto (đổi bìa,
--    chuyển ngăn) hoặc removeListingPhoto (gỡ, hoàn tác, dấu dọn byte): luật theo dòng không thấy giá trị cũ của dòng nên
--    không tách được hai việc ấy; cửa /api/v1 mở đúng thao tác của từng việc. Luật đứng ở đây, không ở trigger.
create policy listing_photos_read_by_permission on listing_photos as restrictive for select
  using ((permission = 'Public' and app.allowed('viewListings') = 'company')
         or app.allowed('viewInternalPhotos') = 'company'
         or (app.allowed('viewInternalPhotos') = 'own' and app.listing_kept_by_me(listing_id)));
create policy listing_photos_insert_by_permission on listing_photos as restrictive for insert
  with check (app.allowed('addListingPhoto') = 'company'
              or (app.allowed('addListingPhoto') = 'own' and app.listing_kept_by_me(listing_id)));
create policy listing_photos_update_by_permission on listing_photos as restrictive for update
  using (app.allowed('updateListingPhoto') = 'company'
         or app.allowed('removeListingPhoto') = 'company'
         or ((app.allowed('updateListingPhoto') = 'own' or app.allowed('removeListingPhoto') = 'own')
             and app.listing_kept_by_me(listing_id)))
  with check (app.allowed('updateListingPhoto') = 'company'
              or app.allowed('removeListingPhoto') = 'company'
              or ((app.allowed('updateListingPhoto') = 'own' or app.allowed('removeListingPhoto') = 'own')
                  and app.listing_kept_by_me(listing_id)));

-- Byte theo dòng ảnh: đọc được byte của ảnh mình đọc được dòng (cùng luật ngăn ở trên). Thêm byte cần addListingPhoto;
-- người giữ căn được kiểm ở dòng ảnh, phải có trước khi giao dịch kết thúc (mục 2). Xoá byte của ảnh mình giữ căn với
-- removeListingPhoto (dọn sau 30 ngày) hoặc addListingPhoto (gỡ byte vừa ghi khi lần thêm hỏng).
create policy photo_bytes_read_by_permission on photo_bytes as restrictive for select
  using (exists (select from listing_photos p where p.id = photo_bytes.photo_id));
create policy photo_bytes_insert_by_permission on photo_bytes as restrictive for insert
  with check (app.allowed('addListingPhoto') is not null);
create policy photo_bytes_delete_by_permission on photo_bytes as restrictive for delete
  using (exists (select from listing_photos p
                  where p.id = photo_bytes.photo_id
                    and (app.allowed('removeListingPhoto') = 'company'
                         or app.allowed('addListingPhoto') = 'company'
                         or ((app.allowed('removeListingPhoto') = 'own' or app.allowed('addListingPhoto') = 'own')
                             and app.listing_kept_by_me(p.listing_id)))));

-- 7. Kho tệp riêng tư của bản thử và bản thật (Supabase). Máy dev, CI và lượt chấm không có lược đồ storage: bỏ qua.
do $$
begin
  if exists (select from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public) values ('anh-can', 'anh-can', false) on conflict (id) do nothing;
  end if;
end $$;
