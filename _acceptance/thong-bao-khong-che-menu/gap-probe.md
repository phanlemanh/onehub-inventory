---
slug: thong-bao-khong-che-menu
at: 2026-12-21T03:18:00Z
verdict: findings
p0: 1
p1: 3
p2: 1
---

# Phản biện context sạch

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design (sổ d-20261221T030529Z-3) | Lối A ghi máy quyết theo một câu trích không quyết nó: «Cho sửa» của chủ kho là cho bài gửi link ở hàng V-2 | Chủ kho đọc lối A như việc đã cho, chỉ soi lối B; cách sửa bài và giới hạn SP-che đi qua không ai hỏi | Dòng sổ mới thay dòng cũ, thành câu hỏi người | fixed: dòng sổ mới supersedes d-…-3, lối A thành Hỏi-1 trên thẻ, design ghi tiền lệ chỉ là gần giống |
| P1 | contract, evals (AC-4, E4) | Không ghim cây chấm có chân DT-2, không ghim máy; E4 không có đối chứng; mẫu log viết tay | Chấm trên cây chưa có DT-2 hay trên Studio thì RF5 xanh cả khi chưa sửa — E4 xanh rỗng | Ghim cây chứa 500f6222a và máy Mini M6; đối chứng bài cũ; mẫu log thật | fixed: AC-4 ghim cây và máy, E4 thoát 2 «cây chấm chưa có chân DT-2», đối chứng bài cũ ×20 in số, bao.mjs --tu-kiem đọc log thật của C và của cặp phá |
| P1 | design, evals (AC-2, E2) | Chiều đỏ dựa vào cú bấm thử của locator — cú bấm ấy tự cuộn và thử lại, có thể né thông báo | Lần thử sau cuộn mục ra khỏi dải che, bấm thử lọt, ca đỏ hoặc chập chờn | Bấm chuột vào tâm đã đo, kiểm vị trí trước và sau | fixed: chiều đỏ dùng page.mouse.click, khẳng định không lời từ chối mới, menu còn mở, cuộn và toạ độ không đổi, thông điệp ghim «vị trí đã đổi trong lúc bấm thử» |
| P1 | evals (E3), contract (AC-3) | Ma trận cấm thiếu: 7 chuỗi cấm mà chỉ 4 chiều đỏ, không ca bỏ expect ở anh-can-the-gioi.ts, phần miễn lệch AC-3 | Thêm test.slow hay sửa _acceptance/config.yaml mà E3 vẫn xanh | Ma trận đủ, thu phần miễn | fixed: ma trận viết trước 10 chiều đỏ (7 chuỗi, 2 ca bỏ expect, sửa config.yaml), miễn chỉ _acceptance/thong-bao-khong-che-menu/ và wiki/log/, AC-3 sửa chữ khớp |
| P2 | evals (E1) | E1 chỉ đọc mã nguồn, không khẳng định lúc chạy rằng không còn thông báo khi mở menu | Lời gọi ở nhánh khác hay con trỏ dời về chỗ vẫn trên thông báo mà E1 vẫn xanh | Khẳng định lúc chạy kèm dòng log | fixed: AC-1 và E1 đòi dòng «K-RF5 truoc-menu: thông báo 0» ở cả 1440 và 360; kiem-goi.mjs thành lớp phụ |
