---
slug: thuc-don-cot-dong-han
at: 2026-12-24T02:34:42Z
verdict: findings
p0: 1
p1: 2
p2: 2
claims_input: ok
---
# Phản biện context sạch — thuc-don-cot-dong-han

Một tác tử mới đọc hồ sơ, phép đo và mã thật, không chạy bài nào.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract AC-4, trang hướng dẫn mục 14 | Trang nói căn đã xoá vẫn được tính là «đã có»; mã thì giấu căn đã xoá khỏi lệnh nạp | Xoá một căn mẫu rồi chạy lại lệnh nạp: lệnh chèn lại mã cũ và dừng với lỗi trùng mã | Sửa câu của trang, hoặc thêm ca kiểm | fixed: trang dặn chỉ xoá thứ vừa tự thêm và nói rõ hậu quả; AC-4 trừ mục 14; sửa lệnh nạp ở OOS-2 |
| P1 | rang E3 | Vùng cho phép không có chỗ cho việc ghim lại hai hồ sơ đã ký đo các tệp này | Lưới đòi ghim lại, commit ấy làm E3 đỏ oan | Cho qua tệp bằng chứng, vẫn chặn tiêu chí | fixed: thêm một ca đúng và một ca sai |
| P1 | contract AC-4 | Bước «Nhận căn» ở phần Đăng nhập không có trong danh sách bước | Người ký tưởng mọi bước ghi đều đã thử | Thêm ca kiểm | descoped: AC-4 chỉ nói các dòng «Thử»; bước này ghi ở OOS-4 |
| P2 | rang E1 | Không chứng nhịp đóng 2 giây có tác dụng | Bộ chọn hết khớp mà E1 vẫn đạt | Đọc nhịp từ trang | fixed: mỗi lượt đọc nhịp thật, khác 2 giây thì không tính là đo |
| P2 | rang E1 | Tệp cấu hình tạm ở gốc kho còn lại khi lượt bị cắt | Bộ kiểm chung đỏ vì tệp lạ | Đặt tệp ngoài gốc | fixed: tệp nằm trong thư mục lượt chạy, git bỏ qua |
