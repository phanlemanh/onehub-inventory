-- 086_cong_tac_doc_dung_nguoi.sql · Ai đọc được công tắc «máy đọc trả lời» của sàn (hàng ZL-8a, đứng trên hàng ZL-6).
-- 085 cho mọi người xem Hộp thư. Từ 083 Đầu khách cũng xem Hộp thư, mà câu trả lời của chủ nhà không phải việc của họ. Nay chỉ còn người có
-- câu trả lời để máy đọc, người xem mọi cuộc của sàn, và người xem kết nối Zalo của sàn.
-- Bài đo: tests/db/goi-y-tra-loi-bang.db.test.ts, tests/db/bang-quyen.db.test.ts.
alter policy owner_reply_switches_read_by_permission on owner_reply_switches
  using ((select app.allowed('readOwnerReply')) is not null
         or (select app.allowed('viewConversations')) = 'company'
         or (select app.allowed('viewMessagingChannel')) is not null);
