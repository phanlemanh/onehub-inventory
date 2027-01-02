---
slug: giu-phim-chi-tinh-mot-lan
at: 2027-01-01T22:10:00Z
verdict: findings
p0: 0
p1: 3
p2: 3
---

# Phản biện trước khi viết mã

Một người đọc mới, chỉ xem thiết kế, hợp đồng, phép kiểm, bài kiểm và mã của phần Chủ nhà. Sáu điều, xử cả sáu trước khi trình.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P1 | contract, evals | hai câu trả lời của câu hỏi gỡ, «Ở lại», «Sửa», «Ghi chủ nhà» chưa có ca | chữa lẻ từng nút vẫn xanh mà số vẫn tự hiện | E1 | fixed: AC-2, E1; «Thôi» của câu hỏi gỡ đỏ thật |
| P1 | design | phép giữ Enter có thể thay phép đang giữ Esc | Esc giữ lâu đóng cả hồ sơ | E1 | fixed: design «Ranh giới», E1 |
| P1 | evals | «phím khác chạy như thường» chưa có phép đo | nuốt mọi phím vẫn xanh | E1 | fixed: E1 |
| P2 | contract, design | chưa nói về mục và ô của mô-đun Zalo | ô lời chào mất xuống dòng | E1 | fixed: AC-3, Out of scope, E1 |
| P2 | evals | ca trình duyệt chưa ghi chiều đỏ | ca xanh sẵn không ai biết | E2 | fixed: E2, chạy trước khi viết bản sửa |
| P2 | evals | chỉ sửa chủ nhà đầu tiên | luôn về người đầu tiên vẫn xanh | E1 | fixed: E1 sửa người thứ hai |
