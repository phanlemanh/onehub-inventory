-- 033_can_thap_tang.sql · Bốn thuộc tính thấp tầng của căn (hàng NT-F, hồ sơ nap-tep-khai-niem-moi, lối (a) chờ chủ kho):
-- ontology/entities/Unit.yaml có số tầng (`stories`, RESO Stories), hoàn thiện (`finish_level`), vị trí lô
-- (`lot_position`) và loại hình thấp tầng (`low_rise_type`), nên bảng danh mục chung `catalog_units` có cột của chúng
-- (bài tests/db/danh-muc.db.test.ts, E13 cot-khop-ontology: tập cột bằng tập thuộc tính). Không cột nào bắt buộc; lần
-- nạp danh mục điền chúng là hàng NT-G. Số 033 là số đã dành cho hàng kế của NT-G — dùng ở đây theo G-1012-74.
-- Bảng danh mục chung không có company_id: quyền giữ như 007 (ứng dụng chỉ đọc), không thêm chính sách.

alter table catalog_units
  add column stories       integer constraint catalog_units_stories check (stories >= 1),
  add column finish_level  text constraint catalog_units_finish_level check (finish_level in
                             ('Shell', 'ExteriorFinished', 'BasicFinished', 'Finished')),
  add column lot_position  text constraint catalog_units_lot_position check (lot_position in
                             ('Corner', 'Interior', 'EndUnit')),
  add column low_rise_type text constraint catalog_units_low_rise_type check (low_rise_type in
                             ('Attached', 'SemiDetached', 'Quad', 'Shophouse', 'Detached'));
