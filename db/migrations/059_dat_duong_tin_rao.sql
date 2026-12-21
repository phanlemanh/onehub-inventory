-- 059_dat_duong_tin_rao.sql · Đất và đường riêng của lần chào (hàng DT-8, dat-va-duong-thap-tang; chủ kho duyệt Cổng
-- Phạm vi 18/12, Hỏi-1…4 a). Lần chào của sàn giữ bản riêng của tám thuộc tính đất và đường của căn — Diện tích đất,
-- Diện tích sàn, Mặt tiền, Chiều sâu, Hình dạng lô, Loại đường, Độ rộng đường, Số mặt thoáng (tên như của Unit, 055) —
-- mỗi giá trị nhớ nguồn 'Typed' (sàn gõ) hay 'File' (nhập từ tệp), như năm thuộc tính của 020. Thứ tự thắng riêng Typed ›
-- riêng File › danh mục của căn › đường của dãy, đọc ở một hàm thuần (src/modules/listings/land-road.ts). Danh mục chung
-- không đổi: sàn không có quyền ghi `catalog_units`, `catalog_buildings`. Bảng `listings` đã ép cách ly theo dòng và luật
-- thu hẹp theo `updateListing` (013), nên cột mới thuộc sàn ngay, không thêm chính sách. Số 059 do giám sát đợt cấp 18/12.

alter table listings
  add column if not exists lot_size_area              numeric constraint listings_lot_size_area
                                                        check (lot_size_area >= 0),
  add column if not exists lot_size_area_source       text constraint listings_lot_size_area_source
                                                        check (lot_size_area_source in ('Typed', 'File')),
  add column if not exists building_area_total        numeric constraint listings_building_area_total
                                                        check (building_area_total >= 0),
  add column if not exists building_area_total_source text constraint listings_building_area_total_source
                                                        check (building_area_total_source in ('Typed', 'File')),
  add column if not exists lot_width                  numeric constraint listings_lot_width check (lot_width >= 0),
  add column if not exists lot_width_source           text constraint listings_lot_width_source
                                                        check (lot_width_source in ('Typed', 'File')),
  add column if not exists lot_depth                  numeric constraint listings_lot_depth check (lot_depth >= 0),
  add column if not exists lot_depth_source           text constraint listings_lot_depth_source
                                                        check (lot_depth_source in ('Typed', 'File')),
  add column if not exists lot_shape                  text constraint listings_lot_shape check (lot_shape in
                                                        ('Regular', 'WidensToBack', 'NarrowsToBack', 'Irregular')),
  add column if not exists lot_shape_source           text constraint listings_lot_shape_source
                                                        check (lot_shape_source in ('Typed', 'File')),
  add column if not exists road_frontage_type         text constraint listings_road_frontage_type
                                                        check (road_frontage_type in
                                                          ('City Street', 'Private Road', 'Car Alley', 'Motorbike Alley')),
  add column if not exists road_frontage_type_source  text constraint listings_road_frontage_type_source
                                                        check (road_frontage_type_source in ('Typed', 'File')),
  add column if not exists road_width                 numeric constraint listings_road_width check (road_width >= 0),
  add column if not exists road_width_source          text constraint listings_road_width_source
                                                        check (road_width_source in ('Typed', 'File')),
  add column if not exists open_sides                 integer constraint listings_open_sides
                                                        check (open_sides between 1 and 3),
  add column if not exists open_sides_source          text constraint listings_open_sides_source
                                                        check (open_sides_source in ('Typed', 'File'));

-- Một giá trị riêng luôn có nguồn, và nguồn không đứng một mình (như 020). Chạy lại lần hai không thêm gì.
do $$
declare
  col text;
begin
  foreach col in array array['lot_size_area', 'building_area_total', 'lot_width', 'lot_depth', 'lot_shape',
                              'road_frontage_type', 'road_width', 'open_sides'] loop
    if not exists (select 1 from pg_constraint where conname = format('listings_%s_sourced', col)) then
      execute format('alter table listings add constraint %I check ((%I is null) = (%I is null))',
                     format('listings_%s_sourced', col), col, col || '_source');
    end if;
  end loop;
end $$;
