-- 070_noi_du_an.sql · Nối dự án sàn tự tạo với danh mục, và gỡ nối (hàng DT-11, hồ sơ danh-muc-du-an-vnre, quyết định 0089).
-- Bốn việc: (1) dự án của sàn có dấu «đã gỡ» (unlinked_at) và vai API được sửa đúng ba cột nối, theo quyền của hai thao tác
-- mới; (2) căn chờ khớp nhớ mình đến dự án danh mục qua dự án nào của sàn (via_pending_subdivision_id), để gỡ nối đưa đúng
-- căn ấy về; (3) hai thao tác cho Đầu chủ, Trưởng nhóm, Quản trị sàn, cùng vai với gán dự án; (4) một hàm chỉ đọc, chạy bằng
-- quyền người gọi như hai hàm của 067, cho module company-config hỏi lần chào nào đã chuyển hẳn. Chạy hai lần không đổi gì.

-- 1. Dự án của sàn: nối, hoặc đã gỡ, không cả hai. Tên và khoá tên vẫn không ai sửa được.
alter table company_pending_subdivisions add column if not exists unlinked_at timestamptz;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'company_pending_subdivisions_unlinked') then
    alter table company_pending_subdivisions add constraint company_pending_subdivisions_unlinked
      check (unlinked_at is null or subdivision_key is null);
  end if;
end $$;

insert into app.permissions (action, role, scope) values
  ('linkPendingSubdivision', 'ListAgent', 'company'),
  ('linkPendingSubdivision', 'TeamLead', 'company'),
  ('linkPendingSubdivision', 'CompanyAdmin', 'company'),
  ('unlinkPendingSubdivision', 'ListAgent', 'company'),
  ('unlinkPendingSubdivision', 'TeamLead', 'company'),
  ('unlinkPendingSubdivision', 'CompanyAdmin', 'company')
on conflict do nothing;

-- Khoá dòng (for share, for update) cũng qua luật sửa, nên lối thêm căn khoá được dự án nó vừa đọc.
drop policy if exists company_pending_subdivisions_update on company_pending_subdivisions;
create policy company_pending_subdivisions_update on company_pending_subdivisions for update
  using (company_id = app.current_company_id()) with check (company_id = app.current_company_id());
drop policy if exists company_pending_subdivisions_update_by_permission on company_pending_subdivisions;
create policy company_pending_subdivisions_update_by_permission on company_pending_subdivisions as restrictive for update
  using ((select app.allowed('linkPendingSubdivision')) = 'company'
         or (select app.allowed('unlinkPendingSubdivision')) = 'company')
  with check ((select app.allowed('linkPendingSubdivision')) = 'company'
              or (select app.allowed('unlinkPendingSubdivision')) = 'company');
grant update (subdivision_key, matched_at, unlinked_at) on company_pending_subdivisions to quy_hang_app;

-- 2. Căn đến qua dự án nào của sàn. Khoá ngoại là cặp (id, company_id) như 061. Căn chỉ nhớ chỗ nối khi đang mang dự án danh mục.
alter table company_pending_units add column if not exists via_pending_subdivision_id uuid;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'company_pending_units_via_pending_subdivision') then
    alter table company_pending_units add constraint company_pending_units_via_pending_subdivision
      foreign key (via_pending_subdivision_id, company_id) references company_pending_subdivisions (id, company_id);
  end if;
  if not exists (select 1 from pg_constraint where conname = 'company_pending_units_via_catalog') then
    alter table company_pending_units add constraint company_pending_units_via_catalog
      check (via_pending_subdivision_id is null or subdivision_key is not null);
  end if;
end $$;
create index if not exists company_pending_units_via_idx
  on company_pending_units (company_id, via_pending_subdivision_id)
  where via_pending_subdivision_id is not null and retired_at is null;

-- 3. Căn chờ nào trong số này có lần chào đã chuyển hẳn sang căn danh mục (025): gỡ nối để nguyên căn ấy.
create or replace function app.pending_units_moved(p_ids uuid[]) returns setof uuid
  language sql stable security invoker set search_path = public, pg_temp as $f$
    select distinct l.pending_unit_id from listing_pending_units l
     where l.moved_at is not null and l.pending_unit_id = any(p_ids)
$f$;
revoke all on function app.pending_units_moved(uuid[]) from public;
grant execute on function app.pending_units_moved(uuid[]) to quy_hang_app;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if exists (select from pg_roles where rolname = r) then
      execute format('revoke all on function app.pending_units_moved(uuid[]) from %I', r);
    end if;
  end loop;
end $$;
