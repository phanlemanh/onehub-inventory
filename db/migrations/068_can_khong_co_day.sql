-- 068_can_khong_co_day.sql · Căn thấp tầng không thuộc dãy nào (hàng DT-9, hồ sơ ma-can-khong-co-day, quyết định 0088).
-- Dự án, phân khu, dãy là các cấp quy hoạch, có thì ghi. Từ 007 mọi căn phải có toà, nên dự án thấp tầng không chia dãy
-- không vào được danh mục chung. Ở đây căn được trống toà; căn hộ thì vẫn luôn có toà.
-- Từ 007 dự án và phân khu của căn đúng là nhờ khoá ngoại ghép đi qua toà; Postgres bỏ qua khoá ghép khi một cột trống.
-- Vì vậy thêm hai khoá trỏ thẳng cho mọi căn: căn tới dự án, và căn tới phân khu của đúng dự án ấy.
-- Quyền và luật theo dòng giữ như 007 (mọi sàn đọc, vai API chỉ đọc). Không giá trị nào của căn đã có bị đổi. Bài đo:
-- tests/db/ma-can-khong-co-day.db.test.ts. Quay lại: một migration mới, sau khi không còn căn nào trống toà.

-- 1. Slug của dự án, trống ở phân khu: để khoá ngoại của bảng khác chỉ nhận dự án mà không phải thêm cột loại bên ấy.
alter table catalog_nodes
  add column project_slug text generated always as (case when node_type = 'project' then slug end) stored,
  add constraint catalog_nodes_project_slug unique (project_slug);

-- 2. Căn được trống toà; khoá và tên toà chỉ trống cùng nhau, căn hộ luôn có toà, trục chỉ có khi có toà.
alter table catalog_units
  alter column building_key drop not null,
  alter column building_name drop not null,
  add constraint catalog_units_building_pair check ((building_key is null) = (building_name is null)),
  add constraint catalog_units_apartment_has_building
    check (property_sub_type <> 'Condominium' or building_key is not null),
  add constraint catalog_units_stack_needs_building check (stack_key is null or building_key is not null),
-- 3. Căn thuộc một dự án có thật, và phân khu của căn thuộc đúng dự án ấy.
  add constraint catalog_units_project_fk foreign key (subdivision_key) references catalog_nodes (project_slug),
  add constraint catalog_units_complex_of_project foreign key (complex_key, subdivision_key)
    references catalog_nodes (slug, subdivision_slug);
