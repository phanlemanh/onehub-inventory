-- 062_can_cho_hoi_quyen_mot_lan.sql · Đọc căn chờ khớp chỉ hỏi quyền một lần cho cả câu (hàng DT-5a, AC-4: 5.000 căn chờ
-- của một sàn đọc dưới 1,5 giây). Luật đọc của 010 gọi app.allowed cho từng dòng; hàm ấy chỉ nhận tên việc, không nhận gì
-- từ dòng, nên hỏi một lần hay hỏi từng dòng ra cùng một câu trả lời. Bọc nó trong một câu select con thì PostgreSQL tính
-- một lần ở đầu mỗi câu lệnh; người không có quyền, đã bị gỡ hay chưa chọn sàn vẫn nhận câu trả lời rỗng, tức vẫn bị chặn.
-- Ai đọc được gì không đổi; luật theo sàn, luật thêm và luật sửa giữ nguyên. Quay lại: một migration mới viết lại biểu thức
-- của 010. Bài đo: tests/db/can-cho-hoi-quyen-mot-lan.db.test.ts và ca «nam nghin can cho» của
-- tests/db/ten-du-an-can-cho.db.test.ts. Chạy hai lần không đổi gì thêm.
alter policy company_pending_units_read_by_permission on company_pending_units
  using ((select app.allowed('readCompanyLayer')) = 'company');
