-- 061_du_an_cho_khop.sql · Dự án sàn tự tạo (hàng DT-5, hồ sơ du-an-cho-khop, quyết định 0091): bảng
-- `company_pending_subdivisions` giữ mỗi dự án danh mục chưa có thành một mục của sàn, và căn chờ khớp trỏ tới mục ấy. Có
-- company_id, luật theo dòng ép buộc như mọi bảng của sàn (SP-1). Vai API chỉ đọc và thêm: không sửa, không xoá, nên cột nối
-- sang dự án của danh mục (subdivision_key) còn trống tới hàng DT-11. Khoá tên (name_key) do ứng dụng tính bằng fold() của
-- src/modules/company-config/rules.ts; ở đây giữ khuôn và «một tên một mục». Chạy hai lần không đổi gì.

create table if not exists company_pending_subdivisions (
  id              uuid primary key default gen_random_uuid(),
  company_id      uuid not null references companies (id),
  name            text not null check (name = btrim(name) and char_length(name) between 1 and 120),
  name_key        text not null check (char_length(name_key) between 1 and 120),
  subdivision_key text references catalog_nodes (slug),
  matched_at      timestamptz,
  created_at      timestamptz not null default now(),
  retired_at      timestamptz,
  constraint company_pending_subdivisions_matched check ((subdivision_key is null) = (matched_at is null)),
  constraint company_pending_subdivisions_id_company unique (id, company_id)
);
-- Một sàn có một mục đang dùng cho mỗi tên, kể cả khi hai người cùng tạo một lúc.
create unique index if not exists company_pending_subdivisions_one_name
  on company_pending_subdivisions (company_id, name_key) where retired_at is null;

-- Căn chờ khớp trỏ tới dự án của chính sàn mình: khoá ngoại là cặp (id, company_id), vì Postgres kiểm khoá ngoại không qua
-- luật theo dòng. Một căn mang tối đa một dự án; căn đã khớp thì không mang dự án sàn tự tạo.
alter table company_pending_units add column if not exists pending_subdivision_id uuid;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'company_pending_units_pending_subdivision') then
    alter table company_pending_units add constraint company_pending_units_pending_subdivision
      foreign key (pending_subdivision_id, company_id) references company_pending_subdivisions (id, company_id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'company_pending_units_one_project') then
    alter table company_pending_units add constraint company_pending_units_one_project
      check (pending_subdivision_id is null or (subdivision_key is null and unit_key is null));
  end if;
end $$;
create index if not exists company_pending_units_pending_subdivision_idx
  on company_pending_units (company_id, pending_subdivision_id)
  where pending_subdivision_id is not null and retired_at is null;

-- Luật theo sàn và theo quyền: đọc như cả lớp riêng của sàn, thêm cùng quyền với gán dự án. Không có luật sửa hay xoá.
alter table company_pending_subdivisions enable row level security;
alter table company_pending_subdivisions force row level security;
drop policy if exists company_pending_subdivisions_read on company_pending_subdivisions;
create policy company_pending_subdivisions_read on company_pending_subdivisions for select
  using (company_id = app.current_company_id());
drop policy if exists company_pending_subdivisions_insert on company_pending_subdivisions;
create policy company_pending_subdivisions_insert on company_pending_subdivisions for insert
  with check (company_id = app.current_company_id());
drop policy if exists company_pending_subdivisions_read_by_permission on company_pending_subdivisions;
create policy company_pending_subdivisions_read_by_permission on company_pending_subdivisions as restrictive for select
  using (app.allowed('readCompanyLayer') = 'company');
drop policy if exists company_pending_subdivisions_insert_by_permission on company_pending_subdivisions;
create policy company_pending_subdivisions_insert_by_permission on company_pending_subdivisions as restrictive for insert
  with check (app.allowed('assignPendingUnitProject') = 'company');
revoke all on company_pending_subdivisions from public;
grant select, insert on company_pending_subdivisions to quy_hang_app;
