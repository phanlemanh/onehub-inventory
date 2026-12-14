-- Bản phá của hàng 18a (tests/db/khoa-ban-giao.db.test.ts): luật đọc của listings chỉ xét sàn đặt trong phiên, bỏ điều kiện người còn làm.
drop policy listings_read on listings;
drop policy listings_read_by_permission on listings;
create policy listings_read on listings for select
  using (company_id = nullif(current_setting('app.company_id', true), '')::uuid);
