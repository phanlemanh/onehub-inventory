---
slug: pyyaml-tuy-chon
at: 2026-12-06T14:58:00Z
verdict: findings
p0: 1
p1: 3
p2: 0
---

# Gap probe — pyyaml-tuy-chon

Một tác tử context sạch đọc design doc, contract, evals, sổ quyết định và claim-scan (12 dòng). Một lượt, không probe lại.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | design | Dòng sổ chọn cách 1 ghi máy quyết, nguồn mục-tiêu, nhưng câu trích (sổ khai-vai-va-man) không loại được cách 2. Cách 2 có lợi thật: không sửa tệp vendor tầng high, không lệch hash repo-setup. Cùng lỗi với [chuan-hoa-he-design-2#F1] | Chủ kho ký câu upstream mà không thấy rằng chính cách 1 sinh ra giá xung đột mỗi lần nâng; câu hỏi bị lật khi code đã gộp | Thay dòng cũ bằng câu hỏi chỉ-người có cách 2 làm lối khác, hiện cạnh câu upstream ở Cổng 1 | human-gate1: dòng sổ mới supersedes d-20261206T144439Z-3 thành câu hỏi chỉ-người (khuyến nghị cách 1, lối khác cách 2 kèm giá) |
| P1 | evals | E6 và E7 không chứng rằng python3 đầu PATH là python3 Vitest và make check thật sự gọi | Bài kiểm gọi một python có PyYAML qua đường khác PATH; E6 và E7 vẫn xanh trong khi phụ thuộc còn | Lớp vỏ đếm số lần được gọi; khẳng định lớn hơn 0 | fixed: lớp vỏ python3 ghi mỗi lần gọi; E6 và E7 đỏ với 'was never called' khi số lần là 0 (đo: E6 gọi 21 lần). Chiều đỏ trên cây 47e7d1d6 không dựng: E1 và E2 đã chạy chiều đỏ trên bộ đọc của 47e7d1d6 |
| P1 | contract | Phép quét AC-4 không khớp dạng import json,sys,yaml, chỉ bắt hai bài nhờ safe_load; make check không chạy bài DB nên không là lưới cuối | Một bài DB có import json,sys,yaml rồi yaml.load lọt cả AC-4 lẫn AC-7 | Quét theo quan hệ: yaml ở bất kỳ vị trí nào trong câu import, hay gọi hàm load/dump của PyYAML; chiều đỏ là dòng cài vào | fixed: AC-4 quét theo mẫu ấy (mẫu rộng hơn bắt nhầm biến JS tên yaml, đã thu về hàm load/dump); dòng cài 'import json,sys,yaml; yaml.load(' bị bắt; dòng sổ coverage-scan được thay, ghi rằng make check không chạy bài DB |
| P1 | contract | Ô «có PyYAML» của trục Python không có AC; câu «bộ đọc dự phòng cho đúng dữ liệu PyYAML trên bốn tệp» không có phép đo | Bộ đọc dự phòng lệch PyYAML ở một giá trị trong bốn tệp; bài DB không chạy trong lượt chấm đỏ trên máy hai | AC mới so load_yaml_file dưới -S với yaml.safe_load trên tệp rút từ mã hai bài, chiều đỏ là bản sao bộ đọc bị phá | fixed: AC-8 và E8; bốn tệp rút từ mã hai bài kiểm; bản sao bộ đọc bị phá khác trên 2 tệp |
