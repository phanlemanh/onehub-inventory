-- 046_can_cho_khop_du_an.sql · Căn chờ khớp mang dự án (hàng NT-G, hồ sơ thap-tang-danh-muc-bang-hang; khái niệm
-- PendingUnit.subdivisionKey, lệnh assignPendingUnitProject). Mã căn thấp tầng dạng dãy-số («LK05-12») lặp lại giữa các
-- dự án, nên căn chờ thấp tầng chỉ khớp vào danh mục trong dự án của nó (Cổng Phạm vi 14/12, Hỏi-3); căn chờ chưa có dự
-- án không bao giờ khớp vào căn thấp tầng. Cột trỏ nút dự án của danh mục chung bằng khoá ngoại ghép như toà ở 007;
-- danh mục chung không đổi dòng nào. Bảng vẫn là bảng của sàn: company_id, luật theo dòng ép buộc và quyền ghi của 010
-- giữ nguyên (SP-1). Luật sửa của 010 đã nhận matchPendingUnits, và ba vai gán dự án cũng là ba vai khớp, nên luật
-- không đổi; chỉ thêm ba dòng quyền. Số 046 do giám sát đợt cấp 14/12 (043 của 18a, 044/045 của 18b).

-- 1. Dự án của căn chờ: không bắt buộc, trỏ đúng một nút loại dự án.
alter table company_pending_units add column if not exists subdivision_key text;
alter table company_pending_units add column if not exists subdivision_type text
  generated always as (case when subdivision_key is not null then 'project' end) stored;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'company_pending_units_project') then
    alter table company_pending_units add constraint company_pending_units_project
      foreign key (subdivision_key, subdivision_type) references catalog_nodes (slug, node_type);
  end if;
end $$;

-- Lượt khớp sau mỗi lần nạp danh mục tìm căn chờ còn sống, chưa khớp, đã có dự án của từng sàn.
create index if not exists company_pending_units_waiting_project_idx
  on company_pending_units (company_id, subdivision_key)
  where subdivision_key is not null and unit_key is null and retired_at is null;

-- 2. Quyền: cùng ba vai với matchPendingUnits, trong phạm vi sàn. Đầu khách chỉ xem.
insert into app.permissions (action, role, scope) values
  ('assignPendingUnitProject', 'ListAgent', 'company'),
  ('assignPendingUnitProject', 'TeamLead', 'company'),
  ('assignPendingUnitProject', 'CompanyAdmin', 'company')
on conflict do nothing;
