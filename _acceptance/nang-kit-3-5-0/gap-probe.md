---
slug: nang-kit-3-5-0
at: 2026-12-04T00:41:09Z
verdict: findings
p0: 2
p1: 2
p2: 1
---

# Phản biện context sạch — nang-kit-3-5-0

Tác tử tươi đọc đúng năm đầu vào: design doc, `contract.md`, `evals.yaml`, `decisions.jsonl` và tệp bài học (claim-scan, 12 dòng).

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | decisions | Dòng giữ cỡ (d-20261204T002607Z-12) ghi nguồn mục tiêu nhưng trích chính dòng AC-11 của hợp đồng — căn cứ vòng tròn; d-10 và d-12 viện «lời giao đòi» mà không tệp nào trích câu ấy. Cùng dạng [nang-kit-3-4-0#F1] và [do-hydrate-khong-theo-tran#F1]. | Cổng Phạm vi duyệt hợp đồng vượt cỡ và ba bề mặt tắt như thể người giao đã chốt, trong khi đó là lựa chọn của máy với căn cứ tự trích. | Dòng S1 mới mang supersedes, căn cứ một-lối với lối chết nêu được; bỏ cụm «lời giao đòi». | fixed: d-20261204T004053Z-15 thay d-10, d-20261204T004053Z-16 thay d-12 (một-lối, bỏ «lời giao») |
| P0 | decisions | Dòng bỏ coverage-scan (d-13) ghi một-lối với lối chết tự mâu thuẫn (một chiều mà kê hai trục); Known limit (1) lộ một bên đọc bảng Coverage không kể — `tools/kit-root.mjs` của worktree. Cùng dạng [upgrade-design-assembly-0-112-0#F2]. | Cổng Phạm vi duyệt «không quét» như lối đã chứng chết; bộ tìm gốc kit rơi khỏi Coverage. | Dòng mới mang supersedes, thành câu hỏi hay nêu lối chết thật; thêm hàng Coverage cho bộ tìm gốc kit. | fixed: d-20261204T004053Z-17 thay d-13 thành câu chỉ-người (khuyên không quét); Coverage thêm hàng `tools/kit-root.mjs` trỏ Known limit (1) |
| P1 | contract | Hai hàng Coverage ngoài tiêu chí (thẻ «Nền: đang đo» của NV2; lượt chấm S4 của TC7) dựa vào tiền đề «vòng này chạy bằng bản 3.5.0» mà không eval nào ghi lại bản kit đã dựng thẻ và đã chấm. | Thẻ hay lượt chấm chạy bằng bản khác mà hai hàng vẫn đọc như đã chứng. | Eval in gốc kit đã dùng, hoặc đưa hai hàng vào Known limits. | fixed: hai hàng nêu rõ bộ đệm cài 3.5.0 (nội dung khớp `git archive v3.5.0`, đo 04/12) và trỏ Known limit (6) mới — không có tiêu chí trong vòng này |
| P1 | evals | E4 kê bốn chiều đỏ mà E10 đếm ba bài; chiều bộ đệm không ghim thông điệp. | Đếm lệch thì E10 đỏ ở S4, hoặc chiều bộ đệm không được thử. | Sửa số đếm hoặc ghim thông điệp chiều bộ đệm. | fixed: chiều bộ đệm là phần của bài (a) với thông điệp ghim 'cache rule: a locally made tag at the pinned commit is reused as if it were the real tag'; expected của E4 nói rõ ba bài, bốn chiều đỏ |
| P2 | evals | E1 không có chiều đỏ cho tập plugin (tắt một plugin, thêm khoá lạ); E6 không ghim `rules ran` trên merge-base. | Phép đo chỉ so ref mà vẫn xanh khi tập plugin đổi; kit bỏ luật mà vẫn in đủ OK. | Thêm chiều đỏ cho E1 và E6, cộng vào số đếm E10. | deferred: phép đo dựng từ bộ đo của nang-kit-3-4-0 đã qua hai lượt chấm; vòng đổi ghim không đổi tập plugin (AC-2 đo sáu plugin.json của thẻ) — thêm khi một vòng chạm tập plugin |
