---
slug: danh-muc-du-an-vnre
at: 2026-12-22T06:00:07Z
verdict: findings
p0: 1
p1: 3
p2: 1
---

## Findings

Một tác tử mới đọc hồ sơ và mã, không chạy gì. Cả năm chỗ đã đối chiếu lại với mã trước khi sửa.

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract + evals | Căn thêm sau bằng tên cũ qua ô Dự án không mang dấu đến qua chỗ nối | Gỡ nối thì căn ấy kẹt ở dự án sai, về sau không dò lại được | Thêm căn bằng tên cũ trên màn rồi gỡ | fixed: AC-6, AC-7, E9, E11, thiết kế mục 4 và 5 |
| P1 | design + evals | Gỡ xong, danh mục có dự án trùng tên thì căn mới lại vào dự án sai | Người dùng không còn đường đưa căn mới vào đúng dự án của sàn | Gửi tên và mã dự án sau khi gỡ, ba ca trùng tên | fixed: dấu «đã gỡ», AC-7, E10, Notes ghi ngoại lệ của hồ sơ đã ký |
| P1 | contract + evals | Tệp của kho tới sau VNRE sinh dự án đôi | Căn chờ của sàn không bao giờ khớp | Nạp tệp trùng tên sau VNRE | fixed: AC-1, E2, thiết kế mục 1; VNRE đổi tên thành trùng ghi ở OOS-3 |
| P1 | contract + evals | Dự án của tệp kho bị ẩn khi VNRE bỏ mã | Sàn mới không chọn được dự án mà kho có đủ căn | Dự án từ tệp đã gắn mã rồi bị bỏ | fixed: AC-3, E5 |
| P2 | contract + evals | Nối cả dự án tạo hai lần chào mở trên một căn | Bảng hàng có hai lần chào cho một căn, không ai được báo | Căn danh mục đang có lần chào mở khác | fixed: AC-5, E8; «Gán dự án» dùng chung phép khớp nên cũng được chặn |

Hai ghi chú nhỏ: ca vắng quá 10% nay có cờ nhận bằng tay (AC-2, E3). Lần nạp đầu không có số cũ để so nên một danh sách bị cắt vẫn vào; lần
nạp sau tự bù, để nguyên.

## Thêm sau lượt soi, 22/12/2026

Dãy làm NT-D báo hai chỗ nhớ dự án mà hồ sơ chưa nói tới: vùng làm việc và bản ghim của lần nhập. Đã thêm AC-10, E21, E22 và mục 6 của
thiết kế, đối chiếu với bản nháp NT-D (migration 066, 067). Phần thêm này chưa có người soi độc lập.
