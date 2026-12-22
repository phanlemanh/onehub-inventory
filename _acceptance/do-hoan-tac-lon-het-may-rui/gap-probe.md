---
slug: do-hoan-tac-lon-het-may-rui
at: 2026-12-22T14:30:59Z
verdict: findings
p0: 0
p1: 6
p2: 4
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract | Nói bài đo đỏ do may rủi trong khi ba lượt đỏ đều nằm trong năm lượt mới nhất | Một thay đổi gần đây làm tỉ lệ tăng mà không ai biết | Tách các lượt CI theo thay đổi | đã sửa: 16 lượt trước migration 063 không đỏ, 8 lượt có 063 đỏ 3; nêu vì sao, và nói rõ phần nào chỉ là suy ra |
| P1 | evals | Lời hứa hết đỏ theo may rủi chỉ được chấm bằng một lượt | Bài cũ cũng xanh 21 trên 24 lượt | Chạy nhiều lượt liền | đã sửa: E4 chạy ba lần liền, mỗi lần một cơ sở mới tinh, và kiểm thống kê thật sự mới trước từng lượt đo |
| P1 | evals | Không kiểm thống kê có thật sự trống hay vừa làm mới | Câu làm mới chạy sai vai thì Postgres bỏ qua mà bài vẫn xanh | Đọc giờ làm mới trong danh mục hệ thống | đã sửa ở E1 và E4, có chiều đỏ chạy dưới vai API |
| P1 | evals | Phép đo của hồ sơ đã ký dùng chung tệp bài, không ai chạy lại | Hồ sơ đã ký mất chiều đỏ mà hồ sơ này vẫn đạt | Chạy lại nguyên phép đo ấy | đã sửa: thêm E7 |
| P1 | evals | Bài đo có thể bị làm yếu mà tên ca và mức vẫn còn | Bỏ một câu khẳng định, mọi phép đo vẫn xanh | Tệp bài chỉ được thêm dòng | đã sửa: AC-6 và E6 đòi 0 dòng bị bỏ hay sửa |
| P1 | contract | Hứa «dù sàn có sẵn bao nhiêu tin» mà chỉ đo một mức | Sàn rất nhỏ thì Postgres vẫn đọc cả bảng, câu hứa sai | Đo hơn một mức, nêu phạm vi | đã sửa: đo 400 và 2.000 tin; dưới 400 ghi ở phần không hứa |
| P2 | evals | Migration số nhỏ hơn tới sau 071 có được áp không | Bản thử thiếu cấu trúc của hàng khác | Áp 064 giả sau 071 | đã sửa ở E5 |
| P2 | contract | Con số 4 giây không khớp bảng và không nói từ đâu | Chủ kho không biết tin số nào | Nêu điều kiện của từng số | đã sửa |
| P2 | evals | Chưa nói lấy kế hoạch truy vấn thế nào cho khỏi làm hỏng lần hoàn tác thật | Bài đỏ oan | Lấy trong savepoint rồi quay lui | đã sửa ở E1 |
| P2 | evals | Căn đã khớp danh mục không có chiều đỏ | Gỡ nhầm căn đã khớp mà bài xanh | Bỏ điều kiện ấy thì phải đỏ | đã sửa ở E2 |

Phản biện do một phiên sạch làm, chỉ đọc năm tệp. Hai góp ý về câu chữ (thời gian đo trên máy Studio; tạo chỉ mục phải chờ lần ghi đang dở)
đã sửa trong hợp đồng.
