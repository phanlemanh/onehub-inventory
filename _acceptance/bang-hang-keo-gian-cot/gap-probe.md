---
slug: bang-hang-keo-gian-cot
at: 2026-12-19T14:30:46Z
verdict: findings
p0: 1
p1: 6
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | AC-1 hứa mép đứng đúng chỗ vạch mà phần dư lại chia cho mọi cột chưa kéo | còn bốn cột, kéo hẹp 40 px: cột bên trái rộng thêm, mép lệch vạch khoảng 13 px | cột bên trái chênh 0 px, mép ≤ 2 px | fixed: phần dư chỉ vào cột chưa kéo ở bên phải, không có thì trống sau cột cuối (AC-1, design, E1) |
| P1 | contract | hai cột × 35 % cộng cột số dòng và «…» có thể quá 80 %; không đo lúc bảng hẹp lại sau khi kéo | kéo hết mức ở 1440 rồi mở hồ sơ, mép Toà ra khỏi khung, không kéo lại được | mức tổng 80 %, ca hẹp lại không kéo lại | fixed: thêm mức tổng và ba ca hẹp lại (AC-6, E6) |
| P1 | evals | E9 chỉ chạy hai bài cũ, đếm expect không thấy ngưỡng bị nới | đổi 0 px thành 20 px mà E9 xanh | mười bài viết trước, so từng dòng có phép so với mốc main | fixed: E9 viết lại |
| P1 | contract | hứa máy tính bảng mà không có ca chạm | ngón tay kéo mép thì bảng cuộn, cột không đổi | chuỗi chạm thật ở 1024 | fixed: AC-1 và E1 thêm ca ngón tay |
| P1 | evals | E5 thiếu mở góc nhìn, gói đem lưu, đọc chỗ nhớ bị chặn | trình duyệt chặn lưu trữ làm Bảng hàng hỏng lúc mở | thêm ba ca và hai giá trị hỏng | fixed: AC-5, E5 |
| P1 | design | dòng sổ dẫn đề nghị của máy như mục tiêu; 640 px, mức hẹp nhất, chữ mới không ai thấy | chủ kho ký mà không biết mức và số lần Tab tăng | ghi là máy chọn, nêu đủ số, lên thẻ kèm ảnh | fixed: hai dòng sổ ghi lại |
| P1 | design | Hỏi-2 nói «cùng thói quen Excel» trong khi bấm đúp khác Excel; Hỏi-1 thiếu mặt trái của lối A | bấm đúp cột Dự án đang cắt chữ, cột không đổi hay còn co lại | nêu thẳng khác Excel, thêm lối giãn vừa chữ, ảnh hai lối | fixed: Hỏi-1, Hỏi-2 viết lại |
| P2 | evals | E8 bốn việc không có phép so; E2 chỉ thử một cột | nhóm theo Toà làm mất bề rộng mà bài vẫn xanh | phép so từng việc, đi Tab hết 14 cột | fixed: E2, E8 |
