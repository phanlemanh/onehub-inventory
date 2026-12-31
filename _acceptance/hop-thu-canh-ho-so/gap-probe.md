---
slug: hop-thu-canh-ho-so
at: 2026-12-31T10:35:00Z
verdict: findings
p0: 0
p1: 3
p2: 5
---

Bản soi chạy sau khi chủ kho duyệt thẻ phạm vi, trước khi hợp đồng vào git. Người soi chỉ đọc mã, không chạy bài nào; cột cuối là kết quả sau khi chạy thật.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract, spec | Cột nhóm cuộc kéo được từ 192 tới 320, bài chỉ đo ở 224 | Trưởng nhóm kéo hết cỡ ở 1024, tin trôi khỏi màn | Cảnh với cột 320 ở sáu cỡ | có thật: ở 1024 còn 287 điểm, không thấy tin; từ 1280 đọc trọn. accepted: giới hạn đã biết OOS-6, giám sát chốt 31/12, có cảnh giữ đúng số |
| P1 | spec | Phép đo không biết mép hồ sơ | Khung chạy xuống dưới hồ sơ mà bài vẫn xanh | Trừ hình hồ sơ, đòi khung dừng trước hồ sơ | fixed: thêm phép đo và một phép phá |
| P1 | spec, contract | Chỉ đo khi tin vừa trả lời là dòng cuối | Sàn đã nhắn tiếp, mở hồ sơ thì tin trôi | Cảnh có năm tin của sàn phía sau | fixed: thêm cảnh ở 1024 và 1440, xanh |
| P2 | spec | Không kiểm hồ sơ có thật sự ghim | Cookie không được đọc mà cảnh vẫn xanh | Đòi trạng thái ghim | fixed |
| P2 | contract | Thiếu lối đóng bằng nút Quay lại | Cột không trở lại khi bấm Quay lại | Thêm vào AC-2 và cảnh | fixed: xanh |
| P2 | contract, spec | Dải căn dưới 1280 không được nói tới; Tab không được bấm thật | Con trỏ dừng ở cột đã cất | Bấm Tab một vòng | fixed: thêm cảnh Tab; dải căn ghi ở OOS-5 |
| P2 | rang | Không phép phá nào nhắm vế «về đúng như trước» | Đổi «cất» thành «gỡ» mà không ai hay | Phép phá làm mất chỗ cuộn | fixed: phép phá bỏ chiều cao của cột đã cất. Cách người soi nêu (ẩn hẳn cột) không làm mất chỗ cuộn trên Chromium |
| P2 | contract, spec | Bề rộng gốc không có số ghim | Danh sách đổi bề rộng mà trước và sau vẫn bằng nhau | Ghim 320 cho hai cột | fixed |
