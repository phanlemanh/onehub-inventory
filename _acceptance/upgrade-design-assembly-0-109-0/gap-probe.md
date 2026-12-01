---
slug: upgrade-design-assembly-0-109-0
at: 2026-12-01T16:35:00Z
verdict: findings
p0: 2
p1: 2
p2: 1
---

# Gap probe: upgrade-design-assembly-0-109-0

Một tác tử tươi chỉ đọc design doc, contract, evals, sổ quyết định và tệp bài học xuyên hồ sơ; không đọc mã, không chạy
lệnh.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design (sổ S1: d-3, d-5) | Hai dòng máy quyết lấy căn cứ mục tiêu bằng câu trích từ hồ sơ 0.76.0, câu ấy chỉ quyết cho vòng ấy [nang-kit-3-3-0#F2] | Bỏ quét không gian tiêu chí và chốt khuôn đo qua Cổng Phạm vi như thể chủ kho đã duyệt | Không dòng S1 nào mang căn cứ mục tiêu trỏ tệp của một vòng khác | fixed: hai dòng mới thay d-3, d-5, thành câu hỏi chỉ người kèm khuyến nghị (Hỏi trên thẻ) |
| P0 | design (sổ S1: d-6) | Dòng tách PR #160 ghi một lối, nhưng lối gộp chỉ đắt hơn, không chết | Lựa chọn phạm vi lọt qua cổng với căn cứ không đứng | Mọi dòng một lối nêu được lối khác đã chết thật | fixed: dòng mới thay d-6, thành câu hỏi chỉ người, khuyên tách T2 |
| P1 | evals E14, contract AC-8 | Chiều xanh của bản sao nông không có đối chứng dương: phép kiểm không tìm được gốc mà coi là không có gì để xét thì đầu ra y hệt [vai-dang-nhap-khong-dat-lai#F1] | E14 xanh oan, dòng miễn trừ FALLS_BACK được duyệt trên phép đo rỗng | Khẳng định bản sao nông, rồi một màn mới trong chính bản sao ấy làm cổng đỏ gọi tên structure-first | fixed: AC-8, E14, E15 thêm khẳng định nông, ca màn mới làm cổng đỏ, hai ca đỏ ghim thông điệp |
| P1 | contract AC-4, evals E6, E7 | Công cụ 0.76.0 đọc sổ ở HEAD mà con số ghim 64/76 đo trên sổ ở aebe4210 | Người viết phép đo phải lặng lẽ đổi đầu vào hoặc sửa số sau khi thấy kết quả | AC-4 nói rõ mỗi phía đọc bản sao nào, số ghim trên đúng đầu vào ấy | fixed: AC-4 so hai bản sao (aebe4210 với 0.76.0, HEAD với 0.109.0); ca phá raw-table sửa theme.json của bản sao aebe4210 |
| P2 | evals E16, contract AC-9, Coverage | Ma trận 41 tệp chưa kê ra; bảng Coverage dùng mẫu gộp | Một tệp adopt sửa ngoài ý muốn được tính vào 41 và qua cổng | Kê đủ tên tệp trong hồ sơ trước Gate 1, mỗi dòng kèm số tệp, tổng 41 | fixed: bảng Coverage kê đủ 41 tên và số mỗi dòng; sửa luôn chỗ Context đặt dòng nhật ký wiki sai commit |
