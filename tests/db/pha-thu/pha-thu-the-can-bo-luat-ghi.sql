-- Bản phá của hàng ZL-7 (tests/db/khoa-ban-giao-pha.db.test.ts): luật ghi thẻ căn trong tin không hỏi sàn, quyền hay căn đứng tên ai.
drop policy conversation_cards_insert on conversation_cards;
drop policy conversation_cards_insert_by_permission on conversation_cards;
create policy conversation_cards_insert on conversation_cards for insert with check (true);
