---
slug: autonomy-proof-gate
at: 2026-12-01T07:45:00Z
verdict: findings
p0: 1
p1: 1
p2: 2
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P0 | contract | Bối cảnh hứa «luật chơi (high) vẫn do chủ kho sở hữu» mà không gì đo; PR bỏ dòng sở hữu chung và luật nhánh không đòi chủ sở hữu mã duyệt | Một PR chỉ đổi `ci.yml` hay `ontology/` qua đủ năm bước kiểm và được một phiên gộp mà chủ kho không duyệt; E1–E7 vẫn xanh | E5 đọc luật nhánh có đòi chủ sở hữu mã duyệt không | fixed: đọc qua `gh api` — cả hai luật nhánh đòi 0 người duyệt và không đòi chủ sở hữu mã, từ trước PR (kho một chủ không tự duyệt được). Lời hứa sai được sửa thành hiện trạng: bậc `medium`/`high` giữ bằng lời (AGENTS.md); E5 nói ra hai con số ở mỗi lượt; thêm dòng Coverage. Thẻ Cổng 1 nêu điều này cho chủ kho. |
| P1 | contract | Bối cảnh nói xoá hay tắt bài kiểm «bị nâng lên bậc người gộp» trong khi GitHub không chặn bậc `medium` | Một PR xoá bài kiểm được gộp khi xanh; chủ kho ký vì tin Bối cảnh | Sửa Bối cảnh, hoặc ghim hiện trạng trong E5 | fixed: Bối cảnh nay nói bậc nào ra sao và rằng GitHub không chặn `medium`/`high` (cùng sửa với P0); E5 nói ra số người duyệt bắt buộc. Không thêm Hỏi: PR không đổi điều này, nó có từ trước. |
| P2 | evals | E7 không có bài phá cho người duyệt và luật nhánh của `production` | `ruleset.mjs` thấy tên chủ kho ở chỗ khác và xanh oan khi người duyệt bị gỡ | Hai bài phá, thông điệp ghim | fixed: thêm «production no longer requires @phanlemanh to approve» và «production lost its branch rule»; `ruleset.mjs` đòi cả `deployment_branch_policy` lẫn luật `branch_policy`. |
| P2 | evals | AC-4 quét chữ trong kit; bỏ sót đường bậc chen vào việc `gate` qua chính `ci.yml` | Một bước của việc `gate` chạy `tools/autonomy.py` rồi bỏ kiểm khi bậc low; E3, E4 vẫn xanh | E3 đòi không dòng nào của việc `gate` nhắc luật bậc; bài phá | fixed: `gate-every-pr.mjs` báo «the gate job reads the policy: …»; thêm bài phá chèn bước `tools/autonomy.py` vào việc `gate`. AC-7 nay 19 bài. |
