-- 060_chi_muc_ma_rieng_theo_can.sql · Chỉ mục mã riêng của sàn theo căn (hàng BH-2, phát hiện t4 của lượt chấm vòng 2,
-- AC-8 «Bảng hàng 5.000 lần chào vẫn mở nhanh như cũ»). Từ BH-2 bộ đọc căn danh mục (src/modules/catalog/read-units.ts)
-- tra mã riêng đang hiệu lực của từng căn; không có chỉ mục theo căn thì mỗi căn quét mọi mã riêng của sàn. Chỉ thêm
-- chỉ mục: không đổi bảng, RLS hay quyền. Bài đo: ca 5.000 căn có mã riêng của tests/db/bang-hang-that.db.test.ts.
create index if not exists company_catalog_aliases_unit_code_idx
  on company_catalog_aliases (company_id, unit_key)
  where kind = 'ma' and retired_at is null and unit_key is not null;
