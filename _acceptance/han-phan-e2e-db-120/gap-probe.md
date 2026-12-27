---
slug: han-phan-e2e-db-120
at: 2026-12-27T16:34:36Z
verdict: findings
p0: 0
p1: 3
p2: 5
---

# Phản biện context sạch

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | rang/so-sanh.mjs, contract AC-2, design | Luật của dòng chú thích trong phép đo khác lời hứa; chủ kho không có câu mẫu | Chủ kho viết 120 trước 90 thì E2 đỏ oan; để nguyên chú thích thì E2 xanh trong khi hợp đồng nói phải đổi | Hai số theo thứ tự nào cũng nhận | fixed: AC-2 nói rõ để nguyên hay sửa đều được, design có câu mẫu, chiều phá tìm dòng theo chỗ đứng |
| P1 | rang/so-sanh.mjs, design | Chỉ nhận ra «đã vào main» khi gốc còn đúng số 120 | Hàng sau đổi hạn lần nữa thì E2, E3 thoát 2 | Tìm lần ghi trong lịch sử của gốc trước | fixed |
| P1 | design | Không dặn lời ghi khi chủ kho sửa trên web | «Update ci.yml» làm `conventional-commits` đỏ | Ghi sẵn lời ghi | fixed |
| P2 | evals E2 | `ci.yml` nằm trong t1_skip_globs, cổng không coi bằng chứng là cũ | Sửa thêm một dòng sau vòng chấm mà cổng vẫn xanh | Chạy lại E2 ngay trước khi gộp | fixed: ghi ở Giới hạn của design |
| P2 | rang/so-sanh.mjs | Bớt một dòng thì chỉ in dòng đứng vào chỗ ấy | Người đọc không biết đã mất phần nào | In cả hai bên | fixed |
| P2 | contract | Mốc cảnh báo 65 phút ở dem-giao-nhan.ts dựa trên hạn 90 | Chú thích ở đó cũ đi | Nói trong Notes | fixed: giữ mốc có chủ ý, chú thích để hàng sau |
| P2 | contract | Chưa nói cái giá trên main | Gộp dồn thì main không có lượt nào chạy trọn | Nói trong Notes | fixed |
| P2 | decisions, contract, design | Sổ ghi PR 460, hợp đồng ghi PR 455 | Người tra mở nhầm PR | Đối chiếu lượt CI | không phải lỗi: cả hai đều bị dừng ở phút 90, PR 455 ngày 26/12 và PR 460 ngày 27/12; hai tệp nay nêu cả hai |

Phản biện này đọc bản 120 phút. Bản 150 chỉ đổi con số và lời giải thích; luật đo không đổi, cả ba phép đo chạy lại trên bản 150.
