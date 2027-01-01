---
slug: mot-cho-luu-lien-he-va-chu-nha
at: 2026-12-31T14:19:00Z
verdict: findings
p0: 1
p1: 3
p2: 1
---

# Phản biện trước khi viết mã

Một người đọc mới, chỉ xem thiết kế, hợp đồng, phép kiểm và sổ quyết định. Năm điều, vá cả năm trước khi viết mã.

## Findings

| Mức | Tệp | Thiếu | Hỏng thế nào | Cách xử |
| --- | --- | --- | --- | --- |
| P0 | evals | chiều «đang ghi mới rồi chọn «Sửa»» không có phép đo | mất chữ mà không hỏi, vẫn xanh | fixed: E1 |
| P1 | contract, design, evals | chưa định phím làm gì khi lần lưu trước lỗi, khi người khác vừa sửa | ghi đè bản của người kia vẫn đạt | fixed: AC-3, bảng phím, E1 |
| P1 | evals | «không thôi» chỉ đo bằng số yêu cầu | Esc lúc ghép dấu làm đóng ô vẫn xanh | fixed: E1 |
| P1 | contract | ba điều máy định chưa nêu tên | chủ kho không biết để đổi | fixed: Context, Notes, bảng đã ký |
| P2 | evals | chưa đo «Ghi cuộc gọi» còn ở đáy, và chỗ nút khi mở từ Hôm nay | đáy mất nút vẫn xanh | fixed: E3 |
