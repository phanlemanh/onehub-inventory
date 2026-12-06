---
slug: auto-merge-without-prompt
at: 2026-12-06T13:33:00Z
verdict: findings
p0: 2
p1: 3
p2: 0
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
|---|---|---|---|---|---|
| P0 | decisions | Dòng d-4 ghi máy quyết việc thay AC-2 đã ký của `go-hoi-khi-gop` (`--auto --merge` thôi hỏi), trong khi chính lựa chọn ấy đang được hỏi ở d-7; câu trích AGENTS.md chỉ liên quan, không quyết | Thẻ Cổng 1 trình d-4 là máy đã quyết; chủ kho chọn giữ hỏi ở d-7 mà hồ sơ vẫn ghi AC-2 cũ bị thay | Không dòng máy quyết nào trùng hay phủ định lối khác của một dòng chỉ-người | human-gate1: d-4 và d-7 gộp thành Hỏi-1 (dòng `d-20261206T133525Z-9`, chỉ-người); Context của hợp đồng nói việc thay AC-2 tuỳ Hỏi-1 |
| P0 | decisions | Dòng d-5 ghi một-lối mà lối «bộ so khớp riêng trong hồ sơ» còn sống; d-3 ghi lối chết không phải ràng buộc thật | Bộ so khớp của tệp phép thử hiểu sai cú pháp luật, chiều xanh và chiều đỏ sai cùng lúc, mọi phép đo vẫn Đạt; Cổng 1 không thấy lối khác | Dòng có lối thật hoặc câu hỏi cho người | human-gate1: d-5 thành Hỏi-3 (dòng `-11`, khuyên chỉ dùng tệp phép thử); fixed: d-3 thay bằng dòng `-8`, lối chết là lời giao việc cấm đổi ba tệp của PR |
| P1 | contract, evals | Không phép đo nào khẳng định cả danh sách `ask` chỉ bớt đúng dòng `--auto`; chiều đỏ của E4 đi qua tệp phép thử; mốc `84a2d597` không được giải thích | Một lần sửa sau xoá thêm một luật hỏi ngoài 19 lệnh được thử, E1 đến E5 vẫn xanh | So cả ba danh sách với mốc trước PR, có bản phá đỏ | fixed: AC-4 đòi `ask` = `ask` của `52dd741a` bỏ đúng `Bash(gh pr merge *--auto*)`; thêm E10 (`rang/lists.mjs`) với ba bản phá L1–L3 ở E6; Context giải thích hai mốc |
| P1 | contract, evals | Ma trận AC-2 chưa viết trước; cờ ngắn `-s`, `-r` không có trong Coverage hay Out of scope | `gh pr merge 6 --auto -s` trước PR bị hỏi nhờ `*--auto*`, sau PR thì không; Cổng 1 không thấy | Liệt kê đủ lệnh; quyết cờ ngắn | fixed: AC-2 liệt kê 14 lệnh; Coverage có hàng cờ ngắn; Out of scope ghi cờ ngắn; Notes nói `gh pr merge 6 -s` đã không hỏi từ `go-hoi-khi-gop`, nên không có kiểu gộp mới. Đã kiểm: `gh pr merge --help` (gh 2.89.0) có `-s`, `-r` |
| P1 | evals | Câu hỏi E8 không chỉ tới danh sách «Never ... merge a change to `.github/workflows/`» của AGENTS.md | Hai câu đọc trái nhau; máy không biết làm theo câu nào; E8 vẫn Đạt | Câu hỏi E8 gồm danh sách Never | fixed: AC-8 và câu hỏi E8 gồm danh sách Never và hỏi chỗ đọc được hai nghĩa; human-gate1: Hỏi-2 (dòng `-10`). Đã kiểm: AGENTS.md dòng 204 có câu ấy |
