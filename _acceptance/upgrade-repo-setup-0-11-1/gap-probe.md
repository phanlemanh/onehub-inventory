---
slug: upgrade-repo-setup-0-11-1
at: 2026-12-05T15:20:34Z
verdict: findings
p0: 0
p1: 3
p2: 2
---

# Gap-probe: upgrade-repo-setup-0-11-1

Phản biện context sạch (feature-loop:cham-doc), đọc bốn tệp (thiết kế, hợp đồng, evals, sổ) cùng tệp bài học từ claim-scan.
Một lượt, không chạy lại sau khi sửa.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | contract | Hỏi-2 và d-8 bảo luật cấm sửa `governance/` đã hết, nhưng danh sách «Never» của đoạn quyền thường trực trong `AGENTS.md` vẫn còn dòng «merge a change to `.github/workflows/`, or edit `governance/`». | Chủ kho chọn giữ `governance/outside.toml` vì tin luật cấm đã hết, không thấy chỗ hai điều chọi nhau. | Viết lại Hỏi-2, trích nguyên dòng, nói rõ nó có cấm việc đặt tệp không; ghim dòng ấy trong E3. | fixed: Hỏi-2 trích nguyên dòng và nói nó cấm máy tự ý sửa, không cấm chủ kho đưa tệp vào qua lần nâng mình chọn. Dòng sổ d-16 thay d-8. AC-3 và E3 ghim dòng ấy. Thêm một bài phá trong two-way.mjs. |
| P1 | evals | Lời hứa chính của 0.11.1, là workflow `autonomy-gate.yml` gắn bậc và tắt auto-merge, không có eval đo trên lần chạy thật trên GitHub. | Workflow sai quyền hay đọc nhầm, PR không bị giữ, mà E1 tới E8 vẫn xanh. | AC-9 và E9 đọc lần chạy trên #189 bằng `gh`. Đề xuất cũ: check `autonomy` đỏ, nhãn `high`, auto-merge tắt; thêm đối chứng một PR nháp chỉ đổi docs. | fixed, có chỉnh: thêm AC-9, E9 và `rang/live-gate.mjs`. Đo trên #189 thấy check `autonomy` xanh là đúng thiết kế: nó chỉ đỏ khi bậc không rõ hay auto-merge còn bật. Nên AC-9 đo bốn điều: lần chạy và hai job xanh, bậc `high` (đọc từ nhãn, hoặc từ lời cảnh báo khi kho chưa có nhãn), bước giữ đã chạy, auto-merge tắt. Hai bài phá. Phần đối chứng PR nháp: deferred, đã ghi Known limits. Mở thêm một PR thật là việc ra ngoài kho mà brief không giao; chiều `low` đo cục bộ ở AC-5. |
| P1 | contract | Khoảng hở giữa lúc gộp và lúc chạy `github_setup.py --apply` chỉ được ghi ở Notes, không có câu Hỏi nào. | Gộp rồi chưa chạy `--apply`. Một tác tử bật auto-merge cho PR đổi `CLAUDE.md` (bậc `high` nhưng ngoài `t3_paths`), PR tự gộp. | Thêm một câu Hỏi chỉ người trả lời, kèm bảng các đường `high` nằm ngoài `t3_paths`. | fixed: thêm Hỏi-5 (thứ tự làm, kèm khuyến nghị), nêu đủ các đường `high` ngoài `t3_paths`, dòng sổ d-17. Bảng ấy là dữ kiện tính một lần, ghi trong câu hỏi, không thành eval: bước gộp và `--apply` là việc của chủ kho, không thuộc phạm vi đo của PR. |
| P2 | contract | Hỏi-1 không nói AC và eval đổi ra sao nếu chủ kho chọn lối khác. | Chủ kho chọn «để nguyên»; E3 và E7 đỏ oan. | Ghi rõ lối khác cho AC-3, AC-7, E3, E7. | fixed: Hỏi-1 nêu công tắc `HEADING_RESTORED` và dòng kỳ vọng thay thế cho E3, E7; dòng sổ d-15 thay d-7. |
| P2 | contract | Không AC nào đòi mục nhật ký wiki phải có; hứa «ghi Known limits» mà hợp đồng không có mục ấy. | Mục wiki bị quên, câu cũ «Do not merge…» không được ghi ở đâu. | Thêm Known limits; AC-7 và E7 đòi đúng một mục `wiki/log/` nêu #189, kèm bài phá. | fixed: thêm mục Known limits (Hỏi-3 và hai giới hạn của AC-9). AC-7, E7 và `change-set.mjs` đòi đúng một mục `wiki/log/` mới nêu `#189`. Thêm bài phá trong two-way.mjs. |
