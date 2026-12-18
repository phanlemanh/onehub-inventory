-- 052_dem_luot_goi_ai.sql · Đếm lượt gọi AI của một sàn trong một ngày (hàng NT-K, hồ sơ nap-tep-ai-gioi-han-goi; quyết
-- định 0084): bảng `import_ai_call_days`, mỗi dòng là số lượt máy đoán cột đã gọi Claude cho một sàn trong một ngày theo
-- giờ Việt Nam. Cửa POST /api/v1/imports/suggest lấy một lượt bằng một câu lệnh trước khi gọi (src/modules/imports/
-- call-days.ts); hết lượt thì không gọi. Bảng chỉ giữ con số: không tên tệp, không nội dung, không người gọi. Có
-- company_id, luật theo dòng ép buộc (SP-1). Trần nằm ở cấu hình máy chủ, không ở đây.
create table import_ai_call_days (
  company_id uuid not null references companies (id),
  -- Ngày theo giờ Việt Nam, do câu lấy lượt tính từ giờ máy chủ ứng dụng đưa vào.
  day        date not null,
  calls      integer not null check (calls > 0),
  primary key (company_id, day)
);

-- Luật theo sàn, như mọi bảng của sàn.
alter table import_ai_call_days enable row level security;
alter table import_ai_call_days force row level security;
create policy import_ai_call_days_read on import_ai_call_days for select
  using (company_id = app.current_company_id());
create policy import_ai_call_days_insert on import_ai_call_days for insert
  with check (company_id = app.current_company_id());
create policy import_ai_call_days_update on import_ai_call_days for update
  using (company_id = app.current_company_id())
  with check (company_id = app.current_company_id());
-- Luật thu hẹp: chỉ người được nạp tệp trong sàn đọc và đếm, như chính cửa gọi AI.
create policy import_ai_call_days_read_by_permission on import_ai_call_days as restrictive for select
  using (app.allowed('importListings') is not null);
create policy import_ai_call_days_insert_by_permission on import_ai_call_days as restrictive for insert
  with check (app.allowed('importListings') is not null);
create policy import_ai_call_days_update_by_permission on import_ai_call_days as restrictive for update
  using (app.allowed('importListings') is not null)
  with check (app.allowed('importListings') is not null);

-- Vai ứng dụng: đọc, thêm, và chỉ sửa cột số đếm; không xoá.
revoke all on import_ai_call_days from public;
grant select, insert on import_ai_call_days to quy_hang_app;
grant update (calls) on import_ai_call_days to quy_hang_app;
