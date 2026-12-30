-- Bản phá của hàng ZL-7 (tests/db/khoa-ban-giao-pha.db.test.ts): luật ghi ảnh vào căn từ một tin không hỏi sàn, quyền hay căn đứng tên ai.
drop policy conversation_photos_insert on conversation_photos;
drop policy conversation_photos_insert_by_permission on conversation_photos;
create policy conversation_photos_insert on conversation_photos for insert with check (true);
