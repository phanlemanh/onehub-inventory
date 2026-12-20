---
slug: ngan-goi-hoi-truoc-khi-bo
at: 2026-12-19T15:15:03Z
verdict: findings
p0: 0
p1: 3
p2: 2
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract | Đóng ngăn khi chỉ mới chọn kết quả là câu của chủ kho, sổ ghi máy quyết | Chủ kho tin hai nơi cùng kiểu rồi thấy một nơi hỏi một nơi không | Câu hỏi trên thẻ | fixed: căn cứ đổi sang luật leave-unsaved-asks đã chốt 03/12; chỗ lệch của hồ sơ căn vào NQ-C |
| P1 | contract, evals | Chưa nói lúc đang lưu thì đóng ra sao | Bấm Lưu, mạng chậm, bấm Thôi: hộp nói chưa lưu trong khi giá đã gửi | Ba lối đóng khi lần lưu còn treo | fixed: AC-3 và E1 thêm ba ca, đóng ngay |
| P1 | contract, evals | Chưa định câu báo cho giá chốt, ngày chốt; nút xác nhận giá ít được đo | Xoá ngày chốt rồi Lưu: ngăn im lặng | Bảng bảy ô thiếu | fixed: AC-6, bảng ở design.md, E3 |
| P2 | evals | Phím K dưới hộp hỏi đo rỗng | K thay lối rời đang chờ, báo nhầm không nghe máy | Ca K riêng | fixed: AC-5, E2 |
| P2 | evals | Bộ đếm lần ghi không có đối chứng dương; Esc chưa đo trên trình duyệt thật | Esc một lần đóng cả hai lớp | Ca lưu đếm 1; ca Esc hai lần | fixed: E4 thành 8 ca |
