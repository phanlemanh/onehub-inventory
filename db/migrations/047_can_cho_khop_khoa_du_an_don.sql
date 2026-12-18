-- 047_can_cho_khop_khoa_du_an_don.sql · Khoá dự án của căn chờ thành khoá ngoại đơn (hàng NT-G, hồ sơ
-- thap-tang-danh-muc-bang-hang). 046 thêm cột tính subdivision_type chỉ để khoá ngoại ghép trỏ nút loại dự án, như toà ở
-- 007. Nhưng bảng của lớp riêng của sàn không có cột tính (hàng rào ADR-0018, bài canh lop-rieng-ontology), và mọi cột
-- của nó là một thuộc tính của PendingUnit. Nên khoá ngoại trỏ thẳng slug, khoá chính của catalog_nodes; còn «chỉ nút
-- loại dự án» do lệnh assignPendingUnitProject giữ: nó từ chối khoá không phải dự án trước khi ghi. Bảng vẫn là bảng của
-- sàn: company_id, luật theo dòng ép buộc và quyền ghi giữ nguyên (SP-1). Số 047 do giám sát đợt cấp 15/12.
-- bo-sau: chưa bản nào dùng cột subdivision_type; 046 thêm nó trong cùng PR này, 046 và 047 lên cùng một lượt.

-- 1. Bỏ khoá ngoại ghép và cột tính của 046.
alter table company_pending_units drop constraint if exists company_pending_units_project;
alter table company_pending_units drop column if exists subdivision_type;

-- 2. Khoá ngoại đơn: dự án của căn chờ là một nút có thật của danh mục chung.
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'company_pending_units_subdivision') then
    alter table company_pending_units add constraint company_pending_units_subdivision
      foreign key (subdivision_key) references catalog_nodes (slug);
  end if;
end $$;
