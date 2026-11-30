---
slug: nang-kit-3-3-0
at: 2026-11-29T15:45:00Z
verdict: findings
p0: 2
p1: 2
p2: 1
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | design | Dòng sổ d-20261129T152810Z-15 để máy quyết (căn cứ một-lối) việc nhận thẻ đã ký `english-query-words` đổi sau khi ký; lối «chờ kit vá hoặc hỏi chủ kho» vẫn sống, và chữ trên hồ sơ người đã ký là việc chỉ người quyết | Chủ kho duyệt Cổng Phạm vi mà không được hỏi; sau gộp thẻ anh đã ký đổi từ «5/17 · 12 CHƯA đạt» sang «17/17 đều đạt»; E7 xanh vì ngoại lệ đã ghim sẵn | Đổi d-15 thành câu hỏi chủ kho, ghi supersedes, AC-7 theo câu trả lời | human-gate1: dòng d-20261129T153056Z-29 (Hỏi-9) thay d-15; AC-7 ghi «theo Hỏi-9» |
| P0 | design | Dòng d-20261129T152810Z-3 trích dòng quyết của `nang-kit-3-1` làm căn cứ mục-tiêu — câu ấy chỉ quyết cho vòng ấy [migration-vai-chu-khong-sieu-cap#F1] | Dòng qua cổng với căn cứ không đứng, như thể chủ kho đã duyệt sẵn | Dòng mới supersedes d-3, căn cứ một-lối trích lệnh cấm của đề bài | fixed: dòng d-20261129T153056Z-28 thay d-3, căn cứ một-lối «không ghim vào một commit hay một nhánh thay cho thẻ» |
| P1 | contract | AC-7 ghim ngoại lệ và k-1 trong khi merge-base tính lúc chấm; #147 ký và gộp trước S4 thì thẻ của nó đổi nhiều hơn hai dòng mang sang | E7 đỏ «card of khung-luoi-va-ngan-chi-tiet-2 differs between kits», phải sửa hợp đồng sau Gate 1 | Ghim cây đo vào 7e620f0b và khai Known limit | fixed: AC-7 và E7 đo trên `7e620f0b`; Known limit (4) trong Notes; dòng sổ d-20261129T153056Z-30 |
| P1 | evals | Không phép đo nào đọc lần chạy CI thật; E5 đọc chữ ci.yml, E8 chạy cổng trên máy [dua-deploy-yml-len-main#F1] | ci.yml ghi v3.3.0 mà bước kéo thật lấy bản khác, E5 và E8 vẫn xanh | Eval cross-layer đọc nhật ký việc gate qua gh run view | fixed: E11 (`rang/ci-run.mjs`) cho AC-8, AC-8 thêm vế (cross-layer); nhánh đẩy trước S4 (kế hoạch bước 9b); Known limit (5); dòng sổ d-20261129T153056Z-31 |
| P2 | evals | E4 không ghim n ≥ 1 | `kiem-ban-cai` in «ĐẠT 0/0» mà E4 vẫn xanh | Ghim n ≥ 1, thêm ca đỏ 0/0 | fixed: AC-4 đòi n ≥ 1, sau đó ghim đúng 8/8 khi thẻ có (đo 29/11); E4 thêm chiều đỏ «passed 0 checks, want at least 1»; E10 lên 28 bài |
