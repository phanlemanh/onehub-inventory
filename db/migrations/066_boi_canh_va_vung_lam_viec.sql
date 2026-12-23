-- 066_boi_canh_va_vung_lam_viec.sql · Tệp này nói về đâu, và máy bổ sung (hàng NT-D, hồ sơ nap-tep-boi-canh-va-bo-sung, quyết
-- định 0092). Bốn việc: (1) bảng `company_work_areas` nhớ dự án một sàn hay làm, để lần nạp tệp sau đoán sẵn; có company_id,
-- luật theo dòng ép buộc như mọi bảng của sàn (SP-1); (2) căn chờ khớp có phân khu, và nguồn của dự án, của phân khu;
-- (3) tin có số tầng và nguồn của nó; (4) nguồn của loại hình nhận thêm 'Supplemented' (máy bổ sung) — chỉ cột ấy, không mở
-- sẵn các cột nguồn khác. Không quyền mới: vùng làm việc đọc, ghi, gỡ theo chính ba việc của lần nạp. Chạy hai lần không đổi gì.

create table if not exists company_work_areas (
  id                     uuid primary key default gen_random_uuid(),
  company_id             uuid not null references companies (id),
  subdivision_key        text references catalog_nodes (slug),
  pending_subdivision_id uuid,
  subdivision_name       text not null check (char_length(subdivision_name) between 1 and 200),
  complex_name           text check (char_length(complex_name) between 1 and 200),
  -- Khoá so tên phân khu do ứng dụng tính bằng fold() của src/modules/company-config/rules.ts; rỗng khi không có phân khu.
  complex_key            text not null default '' check (char_length(complex_key) <= 200),
  property_sub_type      text check (property_sub_type in
                           ('Condominium', 'Townhouse', 'Single Family Residence', 'Unimproved Land')),
  price_unit             text check (price_unit in ('Billion', 'Million', 'Dong', 'MillionPerSqm')),
  created_at             timestamptz not null default now(),
  last_used_at           timestamptz not null default now(),
  constraint company_work_areas_one_project check ((subdivision_key is null) <> (pending_subdivision_id is null)),
  constraint company_work_areas_complex_keyed check ((complex_name is null) = (complex_key = '')),
  -- Khoá ngoại là cặp (id, company_id) như 061: Postgres kiểm khoá ngoại không qua luật theo dòng.
  constraint company_work_areas_pending_subdivision
    foreign key (pending_subdivision_id, company_id) references company_pending_subdivisions (id, company_id)
);
-- Một sàn có một dòng cho mỗi cặp dự án và phân khu, kể cả khi hai người cùng áp một lúc.
create unique index if not exists company_work_areas_one_place
  on company_work_areas (company_id, coalesce(subdivision_key, pending_subdivision_id::text), complex_key);

alter table company_work_areas enable row level security;
alter table company_work_areas force row level security;
drop policy if exists company_work_areas_read on company_work_areas;
create policy company_work_areas_read on company_work_areas for select
  using (company_id = app.current_company_id());
drop policy if exists company_work_areas_insert on company_work_areas;
create policy company_work_areas_insert on company_work_areas for insert
  with check (company_id = app.current_company_id());
drop policy if exists company_work_areas_update on company_work_areas;
create policy company_work_areas_update on company_work_areas for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());
drop policy if exists company_work_areas_delete on company_work_areas;
create policy company_work_areas_delete on company_work_areas for delete
  using (company_id = app.current_company_id());
-- Luật thu hẹp theo việc: xem trước thì đọc, lượt ghi cuối thì thêm và sửa, hoàn tác thì sửa lại hoặc gỡ. Mỗi luật hỏi quyền một
-- lần cho cả câu lệnh, như 062 và 063.
drop policy if exists company_work_areas_read_by_permission on company_work_areas;
create policy company_work_areas_read_by_permission on company_work_areas as restrictive for select
  using ((select app.allowed('importListings')) is not null);
drop policy if exists company_work_areas_insert_by_permission on company_work_areas;
create policy company_work_areas_insert_by_permission on company_work_areas as restrictive for insert
  with check ((select app.allowed('continueImport')) is not null);
drop policy if exists company_work_areas_update_by_permission on company_work_areas;
create policy company_work_areas_update_by_permission on company_work_areas as restrictive for update
  using ((select app.allowed('continueImport')) is not null or (select app.allowed('undoImport')) is not null)
  with check ((select app.allowed('continueImport')) is not null or (select app.allowed('undoImport')) is not null);
drop policy if exists company_work_areas_delete_by_permission on company_work_areas;
create policy company_work_areas_delete_by_permission on company_work_areas as restrictive for delete
  using ((select app.allowed('undoImport')) is not null);
revoke all on company_work_areas from public;
grant select, insert, update, delete on company_work_areas to quy_hang_app;

-- Căn chờ khớp: phân khu, và ai nói dự án, ai nói phân khu. Căn có từ trước không có nguồn: không ai ghi lại thì không đoán.
alter table company_pending_units
  add column if not exists project_source text constraint company_pending_units_project_source
                                          check (project_source in ('Typed', 'File', 'Supplemented')),
  add column if not exists complex_name   text constraint company_pending_units_complex_name
                                          check (char_length(complex_name) between 1 and 200),
  add column if not exists complex_source text constraint company_pending_units_complex_source
                                          check (complex_source in ('Typed', 'File', 'Supplemented'));

-- Tin: số tầng của căn thấp tầng, đọc từ chữ của tệp hay sàn gõ; máy không tự điền.
alter table listings
  add column if not exists stories        integer constraint listings_stories check (stories >= 1),
  add column if not exists stories_source text constraint listings_stories_source check (stories_source in ('Typed', 'File'));

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'company_pending_units_project_sourced') then
    alter table company_pending_units add constraint company_pending_units_project_sourced
      check (project_source is null or subdivision_key is not null or pending_subdivision_id is not null);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'company_pending_units_complex_sourced') then
    alter table company_pending_units add constraint company_pending_units_complex_sourced
      check ((complex_name is null) = (complex_source is null));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'listings_stories_sourced') then
    alter table listings add constraint listings_stories_sourced check ((stories is null) = (stories_source is null));
  end if;
end $$;

-- Nguồn của loại hình (020) nhận thêm máy bổ sung.
alter table listings drop constraint if exists listings_property_sub_type_source_check;
alter table listings add constraint listings_property_sub_type_source_check
  check (property_sub_type_source in ('Typed', 'File', 'Supplemented'));
