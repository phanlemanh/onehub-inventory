-- 085_xet_dung_can_cua_chu_nha.sql · Dòng «Đã ghi» chỉ thêm được cho căn của chính chủ nhà đang nhắn (hàng ZL-6, hồ sơ
-- tra-loi-thanh-ket-qua-goi, AC-8, quyết định 0107). Đứng trên 085_tra_loi_thanh_ket_qua_goi.sql.
-- Luật thêm ở tệp trước hỏi người ghi có giữ căn không, mà không hỏi căn có phải của chủ nhà trong cuộc ấy không: người chỉ giữ căn của
-- chủ nhà khác, ghi thẳng vào cơ sở dữ liệu, thêm được một dòng vào cuộc họ không đọc được. Cửa ghi của sản phẩm đã chặn; đây là lớp
-- thứ hai. Hai bảng gợi ý và bỏ qua đã hỏi chủ nhà của căn mình giữ, nên không đổi.
-- Gộp liên hệ dời cả cuộc lẫn căn sang liên hệ còn lại (073, 028), nên người đang giữ căn vẫn ghi được.
-- Bài đo: tests/db/goi-y-tra-loi-bang.db.test.ts.
drop policy owner_reply_records_insert_by_permission on owner_reply_records;
create policy owner_reply_records_insert_by_permission on owner_reply_records as restrictive for insert
  with check ((select app.allowed('recordOwnerReply')) = 'own' and recorded_by::text = current_setting('app.user_id', true)
              and app.listing_kept_by_me(listing_id)
              and exists (select from conversations c join listing_owners o on o.contact_id = c.contact_id and o.removed_at is null
                           where c.id = owner_reply_records.conversation_id and o.listing_id = owner_reply_records.listing_id));
