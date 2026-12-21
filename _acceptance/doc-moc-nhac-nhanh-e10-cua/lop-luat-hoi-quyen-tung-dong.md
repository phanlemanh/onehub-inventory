---
type: note
title: Lớp luật RLS hỏi quyền theo từng dòng (pg_policies của cơ sở dữ liệu dừng ở 062, 2026-12-21)
---

# Lớp luật RLS hỏi quyền theo từng dòng

Nguồn: `pg_policies` của một cơ sở dữ liệu chạy migration tới 062 (main 3aab92c6a). **65 luật trên 28 bảng** còn gọi `app.allowed(...)` trần; tất cả là RESTRICTIVE. Bản đầu của tệp này đếm 50 bằng cách đọc chữ các tệp migration và sót 15 luật tạo trong vòng lặp `format(...)` (migration 010, lớp riêng của sàn) và luật thêm của `web_vital_samples` (051); những luật ấy đánh dấu «vòng lặp» dưới đây. Bài quét `pg_policies` của AC-2 là phép đếm máy thay cho bảng tay này.

| Bảng | Luật | Loại | Lệnh | Ghi chú |
|---|---|---|---|---|
| admin_events | admin_events_read_by_permission | RESTRICTIVE | SELECT |  |
| agreements | agreements_insert_by_permission | RESTRICTIVE | INSERT |  |
| agreements | agreements_update_by_permission | RESTRICTIVE | UPDATE |  |
| company_catalog_aliases | company_catalog_aliases_insert_by_permission | RESTRICTIVE | INSERT |  |
| company_catalog_aliases | company_catalog_aliases_update_by_permission | RESTRICTIVE | UPDATE |  |
| company_fee_items | company_fee_items_insert_by_permission | RESTRICTIVE | INSERT |  |
| company_fee_items | company_fee_items_read_by_permission | RESTRICTIVE | SELECT |  |
| company_fee_items | company_fee_items_update_by_permission | RESTRICTIVE | UPDATE |  |
| company_fee_schedule_versions | company_fee_schedule_versions_insert_by_permission | RESTRICTIVE | INSERT |  |
| company_fee_schedule_versions | company_fee_schedule_versions_read_by_permission | RESTRICTIVE | SELECT |  |
| company_fields | company_fields_insert_by_permission | RESTRICTIVE | INSERT | vòng lặp |
| company_fields | company_fields_read_by_permission | RESTRICTIVE | SELECT | vòng lặp |
| company_fields | company_fields_update_by_permission | RESTRICTIVE | UPDATE | vòng lặp |
| company_import_templates | company_import_templates_insert_by_permission | RESTRICTIVE | INSERT | vòng lặp |
| company_import_templates | company_import_templates_read_by_permission | RESTRICTIVE | SELECT | vòng lặp |
| company_import_templates | company_import_templates_update_by_permission | RESTRICTIVE | UPDATE | vòng lặp |
| company_labels | company_labels_insert_by_permission | RESTRICTIVE | INSERT | vòng lặp |
| company_labels | company_labels_read_by_permission | RESTRICTIVE | SELECT | vòng lặp |
| company_labels | company_labels_update_by_permission | RESTRICTIVE | UPDATE | vòng lặp |
| company_members | company_members_by_permission | RESTRICTIVE | SELECT |  |
| company_pending_units | company_pending_units_insert_by_permission | RESTRICTIVE | INSERT | vòng lặp |
| company_pending_units | company_pending_units_update_by_permission | RESTRICTIVE | UPDATE | vòng lặp |
| company_value_aliases | company_value_aliases_insert_by_permission | RESTRICTIVE | INSERT | vòng lặp |
| company_value_aliases | company_value_aliases_read_by_permission | RESTRICTIVE | SELECT | vòng lặp |
| company_value_aliases | company_value_aliases_update_by_permission | RESTRICTIVE | UPDATE | vòng lặp |
| contacts | contacts_insert_by_permission | RESTRICTIVE | INSERT |  |
| contacts | contacts_read_by_permission | RESTRICTIVE | SELECT |  |
| contacts | contacts_update_by_permission | RESTRICTIVE | UPDATE |  |
| import_ai_call_days | import_ai_call_days_insert_by_permission | RESTRICTIVE | INSERT |  |
| import_ai_call_days | import_ai_call_days_read_by_permission | RESTRICTIVE | SELECT |  |
| import_ai_call_days | import_ai_call_days_update_by_permission | RESTRICTIVE | UPDATE |  |
| import_runs | import_runs_insert_by_permission | RESTRICTIVE | INSERT |  |
| import_runs | import_runs_read_by_permission | RESTRICTIVE | SELECT |  |
| import_runs | import_runs_update_by_permission | RESTRICTIVE | UPDATE |  |
| listing_events | listing_events_insert_by_permission | RESTRICTIVE | INSERT |  |
| listing_events | listing_events_read_by_permission | RESTRICTIVE | SELECT |  |
| listing_owners | listing_owners_insert_by_permission | RESTRICTIVE | INSERT |  |
| listing_owners | listing_owners_read_by_permission | RESTRICTIVE | SELECT |  |
| listing_owners | listing_owners_update_by_permission | RESTRICTIVE | UPDATE |  |
| listing_pending_units | listing_pending_units_insert_by_permission | RESTRICTIVE | INSERT |  |
| listing_pending_units | listing_pending_units_read_by_permission | RESTRICTIVE | SELECT |  |
| listing_pending_units | listing_pending_units_update_by_permission | RESTRICTIVE | UPDATE |  |
| listing_photos | listing_photos_insert_by_permission | RESTRICTIVE | INSERT |  |
| listing_photos | listing_photos_read_by_permission | RESTRICTIVE | SELECT |  |
| listing_photos | listing_photos_update_by_permission | RESTRICTIVE | UPDATE |  |
| listing_units | listing_units_insert_by_permission | RESTRICTIVE | INSERT |  |
| listing_units | listing_units_read_by_permission | RESTRICTIVE | SELECT |  |
| listing_units | listing_units_update_by_permission | RESTRICTIVE | UPDATE |  |
| listings | listings_delete_by_permission | RESTRICTIVE | DELETE |  |
| listings | listings_insert_by_permission | RESTRICTIVE | INSERT |  |
| listings | listings_read_by_permission | RESTRICTIVE | SELECT |  |
| listings | listings_update_by_permission | RESTRICTIVE | UPDATE |  |
| owner_calls | owner_calls_read_by_permission | RESTRICTIVE | SELECT |  |
| owner_floor_prices | owner_floor_prices_read_by_permission | RESTRICTIVE | SELECT |  |
| owner_phone_reveals | owner_phone_reveals_insert_by_permission | RESTRICTIVE | INSERT |  |
| photo_bytes | photo_bytes_delete_by_permission | RESTRICTIVE | DELETE |  |
| photo_bytes | photo_bytes_insert_by_permission | RESTRICTIVE | INSERT |  |
| saved_view | saved_view_own_delete | RESTRICTIVE | DELETE |  |
| saved_view | saved_view_own_insert | RESTRICTIVE | INSERT |  |
| saved_view | saved_view_own_read | RESTRICTIVE | SELECT |  |
| saved_view | saved_view_own_update | RESTRICTIVE | UPDATE |  |
| share_link | share_link_insert_by_permission | RESTRICTIVE | INSERT |  |
| share_link | share_link_read_by_permission | RESTRICTIVE | SELECT |  |
| share_link_listing | share_link_listing_insert_by_permission | RESTRICTIVE | INSERT |  |
| web_vital_samples | web_vital_samples_insert_by_permission | RESTRICTIVE | INSERT | vòng lặp |
