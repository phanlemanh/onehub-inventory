---
slug: ap-quyet-dinh-thiet-ke-0312
at: 2026-12-03T02:50:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
claims_input: ok
---

# Phản biện context sạch

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | evals, contract | Chữ thừa của lệnh gọi công cụ trong evals.yaml (dòng 133–136) và contract.md (dòng 59–60); evals.yaml không nạp được | Bộ chấm S4 không đọc được evals.yaml, hoặc E15–E16 biến mất lặng | Nạp evals.yaml và đếm id; grep chữ thừa ra rỗng | fixed: xoá dòng thừa; evals.yaml nạp được, 19 id E1–E19 |
| P0 | design (sổ) | d-4 (bỏ gộp biểu tượng 13 px) ghi lối chết không thật; d-5 trích câu không quyết hàng 14 và 17 | Chủ kho thấy hai việc đã trả lời bị đẩy ra ngoài bằng căn cứ không đứng | Dòng sổ mới thay hai dòng ấy | fixed: dòng mới đưa gộp cỡ biểu tượng vào vòng (AC-10) và đo lại thấy 13 px là mã ReUI → Hỏi-2; dòng mới thay d-5 trích đúng câu giữ chỗ hàng 14 và 17 |
| P1 | evals | E5 đọc dòng khuyến nghị thay câu trả lời; E9 tính kỳ vọng bằng chính hàm bị đo; E6 chấm bảng tự khai | Chủ kho chọn lối khác mà E5, E9 vẫn xanh | Đọc dòng gate1 của chủ kho; ma trận viết tay theo vai; ảnh DOM thật | fixed: E5 đọc dòng gate1 có decided_by và đỏ khi chưa có; E9 ma trận viết tay năm vai kèm ca một mục và hai chiều đỏ; E6 chấm bốn ảnh màn thật |
| P1 | contract, evals | AC-2 không định nghĩa «thiếu» cho bảng dán và «Lưu thay đổi»; hai chỗ chỉ có quét mã | Gỡ disabled mà không nói gì, E2 vẫn xanh | Given viết lại; ca dựng thật đếm lần gửi | fixed: AC-2 viết lại từng chỗ; «Lưu thay đổi» góc nhìn ra khỏi trục (khoá khi lưới chưa nạp, không phải thiếu ô); E2 có 10 ca dựng thật, 5 thiếu 5 đủ |
| P1 | evals, coverage | AC-6 qua đường ghi mà không cross-layer, chỉ jsdom; AC-3 không ca trình duyệt; E10 bỏ ranh 768 | Tiêu điểm rơi về body khi danh sách đọc lại; × còn hiện ở 768 | Ca e2e-db cho AC-6, AC-3; E10 đo 768 | fixed: AC-6 gắn (cross-layer), thêm E17 trên Postgres ở 1024 và 1440; E18 cho AC-3 ở 1024; E10 đo 360, 768, 1024 |
