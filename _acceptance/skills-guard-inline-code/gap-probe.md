---
slug: skills-guard-inline-code
at: 2026-12-01T12:52:00Z
verdict: findings
p0: 0
p1: 2
p2: 3
---

# Phản biện context sạch — skills-guard-inline-code

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | Vế «bài kiểm nền không báo 5 dòng» của AC-2/E2 không có đối chứng dương trong cùng lượt | Bài kiểm nền không nạp được hay không đọc cây, in không dòng báo nào, và phép đo đọc thành «không báo» | Thêm vào cây một dòng ghi nền đã bắt; đòi nền báo đúng dòng ấy theo tên | fixed: `BASE_CONTROL` trong ma trận, `inline-shapes.mjs` đòi nền báo `base-control/SKILL.md:1 (cp)`, AC-2 và E2 ghim lời |
| P1 | evals | E6 chỉ đo tên ca; lời hứa giữ 13 ca ghi và 9 ca đọc cũ không phép đo nào giữ | Ca nội dòng mang đúng tên nhưng luôn đúng; hoặc một ca cũ bị xoá mà không ai thấy | Bài phá gỡ lượt 2 giữ bảng ca, đòi `unit-cases` đỏ; E6 đòi 13+9 ca của nền vẫn đạt | fixed: `unit-cases.mjs` đòi 13 ca «reports <dạng>» và 9 ca chỉ đọc của nền đạt; `two-way.mjs` gỡ lượt 2 và đòi cả `inline-shapes` lẫn `unit-cases` đỏ đúng lời. Ghim số bài trong E1: rejected — số bài của kho đổi theo mọi PR khác, E6 đã giữ ca cũ theo tên |
| P2 | evals | E7 đếm từ mốc cố định, không từ chỗ nhánh gặp main mới nhất [d-20261201T095726Z-28] | Main có PR mới được gộp vào nhánh, E7 đỏ oan | Đếm từ chỗ gặp mới nhất, mốc cố định làm cận dưới | fixed: `change-set.mjs` dùng `prBase()` của hồ sơ trước (chỗ gặp mới nhất, `fcd94376` làm cận dưới). Bài phá «gộp main chạm governance/»: deferred — dựng main giả trong bản sao tốn hơn giá trị cho một vòng một tệp |
| P2 | contract | Đoạn mã nội dòng vắt qua xuống dòng và backtick lẻ không được nêu | Chủ kho duyệt với ý mọi lệnh ghi trong mã nội dòng đã bị bắt | Ghi Known limits hoặc OOS, kèm câu thử | fixed: OOS-5 với câu thử |
| P2 | evals | Quy tắc đặt tên «dạng của đoạn ghi đầu» và trục hai backtick × perl chưa được thử | Bản cài đặt tên theo đoạn sau hay báo một dòng nhiều lần, E2 vẫn xanh | Thêm hai dòng viết trước vào `INLINE_WRITES` | fixed: thêm dòng «sed -n rồi cp rồi perl -pi» (đòi `cp`) và dòng `perl -pi` trong hai backtick; số 5 thành 7 ở AC-2, E2, E6 |
