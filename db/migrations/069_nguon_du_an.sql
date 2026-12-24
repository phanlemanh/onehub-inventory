-- 069_nguon_du_an.sql · Nguồn của dự án trong danh mục dùng chung (hàng DT-11, hồ sơ danh-muc-du-an-vnre, quyết định 0091):
-- mỗi dòng nói một dự án của danh mục đến từ đâu — `vnre` là danh sách dự án của VNRE, `kho` là tệp trong db/danh-muc/ — và
-- giữ những gì phân biệt hai dự án cùng tên. Danh mục dùng chung nên không có company_id: mọi sàn đọc, vai API chỉ đọc, chỉ
-- chủ bảng ghi (db/scripts/nap-du-an-vnre.ts). `missing_at` là lúc nguồn thôi liệt dự án ấy; dự án không bao giờ bị xoá, vì
-- căn của sàn đang trỏ tới. Chạy hai lần không đổi gì.

create table if not exists catalog_project_sources (
  source          text not null check (source in ('vnre', 'kho')),
  source_id       text not null check (length(source_id) > 0),
  subdivision_key text not null references catalog_nodes (slug),
  name            text not null check (length(name) > 0),
  ward            text check (length(ward) > 0),
  builder_name    text check (length(builder_name) > 0),
  building_count  integer check (building_count > 0),
  first_seen_at   timestamptz not null default now(),
  last_seen_at    timestamptz not null default now(),
  missing_at      timestamptz,
  constraint catalog_project_sources_pk primary key (source, source_id)
);
create index if not exists catalog_project_sources_by_project on catalog_project_sources (subdivision_key);

alter table catalog_project_sources enable row level security;
alter table catalog_project_sources force row level security;
drop policy if exists catalog_project_sources_read on catalog_project_sources;
create policy catalog_project_sources_read on catalog_project_sources for select using (true);
revoke all on catalog_project_sources from public;
-- Các vai sẵn có của Supabase nhận quyền theo mặc định của máy chủ, không qua public: thu riêng, như 031.
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on catalog_project_sources from %I', r);
    end if;
  end loop;
end $$;
grant select on catalog_project_sources to quy_hang_app;
