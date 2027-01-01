---
slug: cach-ly-chia-ba
at: 2026-12-31T16:44:59Z
verdict: findings
p0: 1
p1: 4
p2: 3
---
## Findings
| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | rang | E3 còn một chỗ giữ chỗ thay cho câu ghim của lỗi thứ hai. | Ca đỏ đúng mà E3 vẫn đỏ. | Câu ghim lấy từ một lượt chạy thật. | fixed: ghi lời lỗi thật sau lượt thử |
| P1 | rang | E1 đọc cả câu kiểm nằm trong chú thích hay sau một lệnh thoát sớm. | Câu kiểm bị vô hiệu mà E1 vẫn xanh. | Bỏ chú thích trước khi đọc; hai chiều đỏ. | fixed: thêm chiều đỏ «put in a remark» và «returns early» |
| P1 | rang | E2 không xem mã thoát của vitest. | Bước dọn cuối tệp hỏng mà mọi ca vẫn ghi đạt. | Đòi mã thoát 0. | fixed: dòng «vitest ended with» |
| P1 | rang | E4 cần thư mục chưa có ở cây mới. | E4 đỏ không vì thay đổi. | Tạo thư mục trước. | fixed: tạo ở đầu chay.sh |
| P1 | rang | E1 nói chịu được hàng sau sửa tệp này mà chưa làm. | Ghép main xong thì E1 đỏ oan. | Ghim blob của bản tách; HEAD chỉ xét khối ba ca và hai hạn. | fixed: rang/tach.txt; tệp của nhánh đọc từ commit của hồ sơ |
| P2 | rang | Danh sách ca viết từ lượt chạy sau khi đổi. | Mất một ca cũ mà danh sách cũng thiếu theo. | Lập từ bản trước hàng này. | fixed: ca.txt đối chiếu với vitest list ở f06082e15 |
| P2 | rang | E1, E3 đọc HEAD; E2, E4 chạy tệp trên đĩa. | Bốn phép đo xét hai bản khác nhau. | Đòi tests/ và db/ đã commit. | fixed: dừng ở đầu chay.sh |
| P2 | rang | Cổng đã có người dùng thì không biết là ai. | Bài chạy vào Postgres của dãy khác. | So tên container với cổng. | fixed: thoát 2, gọi tên cổng |
