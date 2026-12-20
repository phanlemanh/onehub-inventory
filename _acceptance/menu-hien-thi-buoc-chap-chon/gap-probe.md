---
slug: menu-hien-thi-buoc-chap-chon
at: 2026-12-19T16:46:48Z
verdict: findings
p0: 0
p1: 1
p2: 6
claims_input: ok
---
# Phản biện context sạch — menu-hien-thi-buoc-chap-chon

Một tác tử mới đọc hồ sơ, phép đo và mã thật, không chạy bài nào.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals E1 | Phép đo không chạy nhánh «menu còn đang tắt» của bước mới | Nhánh ấy chờ nhầm mà E1 vẫn xanh | Ca thứ ba giữ menu đang tắt 1.500 ms | fixed: thêm ca, AC-1 thêm một câu |
| P2 | rang E1 | Bước cũ đỏ ở danh sách trạng thái không được kiểm nguyên nhân | Đỏ vì trang không mở vẫn tính là đạt | Đòi thông điệp nêu dòng trạng thái | fixed |
| P2 | rang E1 | Mã màu của Playwright có thể làm trượt mẫu đếm | E1 đỏ oan | Tắt màu | fixed |
| P2 | rang E3 | Nhánh chính không có trong bản sao nông thì thông điệp sai | Báo «tệp khác đổi» với danh sách rỗng | Ghim bản cũ, báo rõ thiếu lịch sử | fixed |
| P2 | rang E2 | Chỉ tin mã thoát, không đếm 10 | Bài bị bỏ qua vẫn xanh | Đòi «10 passed» | fixed |
| P2 | bước kiểm | Menu gắn vào trang mà chưa hiện cũng tính là mở | Chờ tới hết giờ như trước | — | chấp nhận: chưa thấy ca thật; menu tắt rời khỏi trang |
| P2 | contract | Không nói giới hạn của bản sửa | Người đọc tưởng hết mọi khe thời gian | — | fixed: Notes |
