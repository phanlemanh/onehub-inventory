-- 055_dat_duong_danh_muc.sql · Đất, đường và số nhà của căn; đường của dãy (hàng DT-4, hồ sơ khai-niem-dat-duong-dia-chi,
-- chủ kho chọn lối (a) của Hỏi-4 ở Cổng Phạm vi 18/12). ontology/entities/Unit.yaml có thêm mười thuộc tính và
-- Building.yaml ba, nên hai bảng danh mục chung có cột của chúng (bài tests/db/danh-muc.db.test.ts, E13 cot-khop-ontology:
-- tập cột bằng tập thuộc tính). Không cột nào bắt buộc; lần nạp danh mục điền chúng là việc sau. Cột liệt kê nhận đúng tập
-- giá trị của YAML; cột số không nhận số âm; open_sides chỉ nhận 1–3. Số 055 do giám sát đợt cấp 18/12.
-- Bảng danh mục chung không có company_id: quyền giữ như 007 (ứng dụng chỉ đọc), không thêm chính sách.

alter table catalog_units
  add column if not exists lot_size_area       numeric constraint catalog_units_lot_size_area check (lot_size_area >= 0),
  add column if not exists building_area_total numeric constraint catalog_units_building_area_total
                                                 check (building_area_total >= 0),
  add column if not exists lot_width           numeric constraint catalog_units_lot_width check (lot_width >= 0),
  add column if not exists lot_depth           numeric constraint catalog_units_lot_depth check (lot_depth >= 0),
  add column if not exists lot_shape           text constraint catalog_units_lot_shape check (lot_shape in
                                                 ('Regular', 'WidensToBack', 'NarrowsToBack', 'Irregular')),
  add column if not exists street_name         text,
  add column if not exists road_frontage_type  text constraint catalog_units_road_frontage_type
                                                 check (road_frontage_type in
                                                   ('City Street', 'Private Road', 'Car Alley', 'Motorbike Alley')),
  add column if not exists road_width          numeric constraint catalog_units_road_width check (road_width >= 0),
  add column if not exists open_sides          integer constraint catalog_units_open_sides
                                                 check (open_sides between 1 and 3),
  add column if not exists street_number       text;

alter table catalog_buildings
  add column if not exists street_name        text,
  add column if not exists road_frontage_type text constraint catalog_buildings_road_frontage_type
                                                check (road_frontage_type in
                                                  ('City Street', 'Private Road', 'Car Alley', 'Motorbike Alley')),
  add column if not exists road_width         numeric constraint catalog_buildings_road_width check (road_width >= 0);
