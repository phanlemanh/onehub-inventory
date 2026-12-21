---
type: note
title: Lớp luật RLS hỏi quyền theo từng dòng (quét ngày 2026-12-21, main 3aab92c6a)
---

# Lớp luật RLS hỏi quyền theo từng dòng

Quét `db/migrations/*.sql` theo thứ tự, lấy định nghĩa mới nhất của mỗi luật (create, rồi alter, drop). **50 luật trên 22 bảng** còn gọi `app.allowed(...)` trần; 1 luật đã bọc câu con (062, `company_pending_units_read_by_permission`). Mọi luật trong lớp là RESTRICTIVE. Bài quét `pg_policies` của AC-2 là phép đếm máy thay cho danh sách tay này.

| Bảng | Luật | Loại | Định nghĩa mới nhất ở |
|---|---|---|---|
| admin_events | admin_events_read_by_permission | RESTRICTIVE | `db/migrations/032_nhat_ky_quan_tri.sql` |
| agreements | agreements_insert_by_permission | RESTRICTIVE | `db/migrations/006_bang_quyen_theo_vai.sql` |
| agreements | agreements_update_by_permission | RESTRICTIVE | `db/migrations/006_bang_quyen_theo_vai.sql` |
| company_catalog_aliases | company_catalog_aliases_insert_by_permission | RESTRICTIVE | `db/migrations/007_danh_muc_nhu_invest.sql` |
| company_catalog_aliases | company_catalog_aliases_update_by_permission | RESTRICTIVE | `db/migrations/007_danh_muc_nhu_invest.sql` |
| company_fee_items | company_fee_items_insert_by_permission | RESTRICTIVE | `db/migrations/012_thue_phi.sql` |
| company_fee_items | company_fee_items_read_by_permission | RESTRICTIVE | `db/migrations/012_thue_phi.sql` |
| company_fee_items | company_fee_items_update_by_permission | RESTRICTIVE | `db/migrations/012_thue_phi.sql` |
| company_fee_schedule_versions | company_fee_schedule_versions_insert_by_permission | RESTRICTIVE | `db/migrations/024_lich_su_muc_thue_phi.sql` |
| company_fee_schedule_versions | company_fee_schedule_versions_read_by_permission | RESTRICTIVE | `db/migrations/024_lich_su_muc_thue_phi.sql` |
| company_members | company_members_by_permission | RESTRICTIVE | `db/migrations/006_bang_quyen_theo_vai.sql` |
| contacts | contacts_insert_by_permission | RESTRICTIVE | `db/migrations/028_lien_he_tren_luoi.sql` |
| contacts | contacts_read_by_permission | RESTRICTIVE | `db/migrations/028_lien_he_tren_luoi.sql` |
| contacts | contacts_update_by_permission | RESTRICTIVE | `db/migrations/028_lien_he_tren_luoi.sql` |
| import_ai_call_days | import_ai_call_days_insert_by_permission | RESTRICTIVE | `db/migrations/052_dem_luot_goi_ai.sql` |
| import_ai_call_days | import_ai_call_days_read_by_permission | RESTRICTIVE | `db/migrations/052_dem_luot_goi_ai.sql` |
| import_ai_call_days | import_ai_call_days_update_by_permission | RESTRICTIVE | `db/migrations/052_dem_luot_goi_ai.sql` |
| import_runs | import_runs_insert_by_permission | RESTRICTIVE | `db/migrations/015_nhap_excel.sql` |
| import_runs | import_runs_read_by_permission | RESTRICTIVE | `db/migrations/015_nhap_excel.sql` |
| import_runs | import_runs_update_by_permission | RESTRICTIVE | `db/migrations/015_nhap_excel.sql` |
| listing_events | listing_events_insert_by_permission | RESTRICTIVE | `db/migrations/030_lich_su_tin_rao.sql` |
| listing_events | listing_events_read_by_permission | RESTRICTIVE | `db/migrations/030_lich_su_tin_rao.sql` |
| listing_owners | listing_owners_insert_by_permission | RESTRICTIVE | `db/migrations/022_chu_nha_cua_can.sql` |
| listing_owners | listing_owners_read_by_permission | RESTRICTIVE | `db/migrations/022_chu_nha_cua_can.sql` |
| listing_owners | listing_owners_update_by_permission | RESTRICTIVE | `db/migrations/022_chu_nha_cua_can.sql` |
| listing_pending_units | listing_pending_units_insert_by_permission | RESTRICTIVE | `db/migrations/053_gan_can_tra_mot_tin.sql` |
| listing_pending_units | listing_pending_units_read_by_permission | RESTRICTIVE | `db/migrations/015_nhap_excel.sql` |
| listing_pending_units | listing_pending_units_update_by_permission | RESTRICTIVE | `db/migrations/015_nhap_excel.sql` |
| listing_photos | listing_photos_insert_by_permission | RESTRICTIVE | `db/migrations/026_anh_can.sql` |
| listing_photos | listing_photos_read_by_permission | RESTRICTIVE | `db/migrations/026_anh_can.sql` |
| listing_photos | listing_photos_update_by_permission | RESTRICTIVE | `db/migrations/026_anh_can.sql` |
| listing_units | listing_units_insert_by_permission | RESTRICTIVE | `db/migrations/053_gan_can_tra_mot_tin.sql` |
| listing_units | listing_units_read_by_permission | RESTRICTIVE | `db/migrations/013_bang_can_chao.sql` |
| listing_units | listing_units_update_by_permission | RESTRICTIVE | `db/migrations/013_bang_can_chao.sql` |
| listings | listings_delete_by_permission | RESTRICTIVE | `db/migrations/015_nhap_excel.sql` |
| listings | listings_insert_by_permission | RESTRICTIVE | `db/migrations/015_nhap_excel.sql` |
| listings | listings_read_by_permission | RESTRICTIVE | `db/migrations/013_bang_can_chao.sql` |
| listings | listings_update_by_permission | RESTRICTIVE | `db/migrations/013_bang_can_chao.sql` |
| owner_calls | owner_calls_read_by_permission | RESTRICTIVE | `db/migrations/034_cuoc_goi_chu_nha.sql` |
| owner_floor_prices | owner_floor_prices_read_by_permission | RESTRICTIVE | `db/migrations/037_gia_day_chu_noi.sql` |
| owner_phone_reveals | owner_phone_reveals_insert_by_permission | RESTRICTIVE | `db/migrations/022_chu_nha_cua_can.sql` |
| photo_bytes | photo_bytes_delete_by_permission | RESTRICTIVE | `db/migrations/026_anh_can.sql` |
| photo_bytes | photo_bytes_insert_by_permission | RESTRICTIVE | `db/migrations/026_anh_can.sql` |
| saved_view | saved_view_own_delete | RESTRICTIVE | `db/migrations/009_goc_nhin.sql` |
| saved_view | saved_view_own_insert | RESTRICTIVE | `db/migrations/009_goc_nhin.sql` |
| saved_view | saved_view_own_read | RESTRICTIVE | `db/migrations/009_goc_nhin.sql` |
| saved_view | saved_view_own_update | RESTRICTIVE | `db/migrations/009_goc_nhin.sql` |
| share_link | share_link_insert_by_permission | RESTRICTIVE | `db/migrations/029_lan_gui.sql` |
| share_link | share_link_read_by_permission | RESTRICTIVE | `db/migrations/029_lan_gui.sql` |
| share_link_listing | share_link_listing_insert_by_permission | RESTRICTIVE | `db/migrations/029_lan_gui.sql` |
