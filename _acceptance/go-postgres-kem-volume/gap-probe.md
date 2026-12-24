---
slug: go-postgres-kem-volume
at: 2026-12-24T01:55:55Z
verdict: findings
p0: 0
p1: 3
p2: 2
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | evals | E4 quét cả tests/ mà không nói cách xử lý mẫu đỏ nằm trong chính bài kiểm | Bài bắt mẫu của mình, hoặc người viết lặng lẽ thêm ngoại lệ | Ghép mẫu lúc chạy; tệp lạ dưới tests/ thiếu -v vẫn đỏ | fixed: ghép chữ lúc chạy, không tệp nào được miễn, thêm ca tệp lạ |
| P1 | evals | E1 và E4 khoá đúng sáu chỗ trong khi bài kiểm ở lại lâu dài | Hàng khác thêm chỗ thứ bảy viết đúng thì bài đỏ oan | Sáu chỗ nằm trọn trong tập tìm được | fixed: đổi sang tập con, thêm ca chỗ thứ bảy xanh và ca mất một chỗ đỏ |
| P1 | evals | E6 chỉ soi commit ghi tay, và paths không có tệp mã | Vòng sửa thêm commit có docker volume prune mà quên khai, E6 vẫn xanh | Commit không khai thì đỏ; soi phần sửa tay của commit gộp | fixed: thêm hai chốt ấy, mỗi chốt một chiều đỏ; paths có sáu tệp |
| P2 | evals | Chiều đỏ của E2 ghép mk/db.mk cũ vào cây mới | Sau khi ghép DT-11, bản cũ không khớp, E2 đỏ dù bản sửa đúng | Lấy tệp hiện tại, chỉ bỏ -v | fixed: đổi như thước đo; lỗi dựng có thông điệp riêng |
| P2 | evals | E1 chạy lệnh sau khi thay biến mà không kiểm đích | Biến lạ lấy giá trị từ môi trường, lệnh gỡ nhầm Postgres của dãy khác cùng dữ liệu | Kiểm đích trước khi gọi docker | fixed: chốt đích trước khi chạy, chiều đỏ đếm 0 lần gọi docker |
