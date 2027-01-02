---
slug: nap-tep-xoa-chu-goc
at: 2026-12-31T14:19:00Z
verdict: findings
p0: 0
p1: 4
p2: 1
---

# Phản biện context sạch — nap-tep-xoa-chu-goc

Tác tử rà cơ sở dữ liệu, context sạch, đọc 093, bài đo, hợp đồng, thiết kế và mã nạp tệp. Chỉ đọc mã, không chạy bài nào. Chạy sau khi chủ kho duyệt phạm vi và trước lần commit đầu của 093.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | 093, mục 8 | Sáu hàm mới của vai API và hai hàm đặc quyền chưa có trong danh sách của `tests/db/bang-quyen.db.test.ts`. | Bài ấy đỏ ở ba chỗ. | Bài `bang-quyen`. | fixed: vai API không gọi được hàm nào của 093; lệnh dọn ghi dấu qua cửa sửa lần nạp đã có, trigger đòi quyền hoàn tác cả sàn; còn một hàm đặc quyền, có tên ở hai danh sách, chờ lời chủ kho |
| P1 | E1, AC-6, AC-7 | Gài lần nạp cũ làm trigger dọn chạy trước phép đo. | Ca quá hạn xanh mà không chứng được lúc mở lần nạp mới có dọn. | Bỏ quyền cao của trigger mà bài vẫn xanh. | fixed: gài khi trigger tắt, kiểm chữ còn đủ ngay trước lúc mở, thêm một bản phá |
| P1 | AC-7 | Lệnh dọn có thể chọn Trưởng nhóm đã bị khoá khỏi sàn. | Lệnh báo xong mà không xoá gì. | Khoá người ấy rồi hỏi lại. | fixed: bỏ qua người bị khoá; xoá được ít hơn số đã đếm thì báo đỏ |
| P1 | 093, bối cảnh | Tên phân khu lấy nguyên từ ô, và tên dự án không dòng nào ghi vào, còn lại sau khi bỏ `text`. | Ai gõ tên người vào cột ấy thì tên nằm lại. | Gài chữ ở cả ba chỗ. | fixed: bỏ cả hai, thêm một bản phá |
| P2 | E1, AC-9 | Ca gửi lại lượt cuối không hỏi danh sách dòng chưa thêm được. | Danh sách sai mà bài xanh. | Gửi kèm dòng đã hứa. | fixed: gửi kèm và đòi danh sách có dòng |
