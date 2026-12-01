---
slug: autonomy-defaults
at: 2026-12-01T10:40:00Z
verdict: findings
p0: 0
p1: 2
p2: 3
---

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | contract | Câu duy nhất giữ bậc `high` nằm trong AGENTS.md, mà AGENTS.md nay `low` và T1; hợp đồng nói hai điều rời nhau, không nối lại | Chủ kho ký vì tin câu của AGENTS.md giữ `governance/**`; sau khi gộp, một PR bỏ câu ấy xanh là tự gộp, không ai xem; E5 chỉ chạy trong lượt chấm của hồ sơ này | Dòng kết quả của `limits` nói thêm AGENTS.md tự nó `low` và T1; Notes nói đúng câu ấy; bài hai chiều ghim lời | fixed: `limits.mjs` tính bậc và hạng `gate` của AGENTS.md và in «AGENTS.md itself is low and T1: a pull request that drops the sentence merges with no person»; Notes và AC-5 nói điều này; E6 thêm bài ghim lời. |
| P1 | contract | Notes hứa ontology, migration, `tools/**` «vẫn T3» không điều kiện, trong khi tệp quyết hạng T3 (`_acceptance/config.yaml`) nay `low` và T2 | Một PR bỏ `ontology/**` khỏi `t3_paths` đi đường T2 xanh-sạch, gộp không người; từ đó PR ontology thành T2 | Câu Notes có điều kiện; dòng của `tiers` nói ra tệp quyết hạng T3 tự nó là `low` và T2 | fixed: Notes nay «chừng nào `_acceptance/config.yaml` còn giữ chúng… tệp ấy nay `low` và T2»; dòng kết quả của `tiers` nói «the file that decides T3, _acceptance/config.yaml, is itself low and T2»; bảng AC-1 đánh dấu dòng ấy. |
| P2 | contract | AC-1 chỉ ghim số đếm, ma trận không nằm trong hợp đồng; Notes thiếu mã sản phẩm và PR tay đổi `package.json` | Chủ kho tưởng đổi phụ thuộc vẫn cần mình; PR tay nâng bản lớn `package.json` là `low` và T2, máy gộp | AC-1 liệt kê từng đường kèm bậc và hạng; Notes nêu thẳng mã sản phẩm và PR tay đổi `package.json` | fixed: AC-1 có bảng 28 đường (trên `main` · ở HEAD · bước `gate`), đối chiếu một-một với `rang/matrix.mjs`; Notes thêm dòng về mã sản phẩm và PR tay đổi `package.json`. |
| P2 | evals | Bài «GitHub đòi chủ mã duyệt» viết tay khoá; E5 chỉ đọc một ruleset trong khi kho có hai | Ruleset thứ hai bật người duyệt mà dòng vẫn nói «chỉ AGENTS.md giữ»; hay khoá viết tay khác API thật | `limits` đọc luật hiệu lực của nhánh (mọi ruleset) và bảo vệ nhánh kiểu cũ; bài phá dùng bản `gh api` thật, sửa một khoá | fixed: `limits.mjs` đọc `rules/branches/<nhánh mặc định>` (mọi ruleset) và `branches/<nhánh>/protection` (404 = không có); bài hai chiều lấy bản đọc thật rồi bật `require_code_owner_review` ở ruleset KHÁC «repo-setup: protect default branch». |
| P2 | evals | E6 chỉ khai `paths: rang/**` mà chạy lại cả năm phép đo trên tệp ngoài `rang/` | Gộp `origin/main` đổi `tools/autonomy.py`; E6 bị carry theo `paths`, bằng chứng hai chiều là của bản cũ | `paths` của E6 = hợp `paths` của E1–E4 cộng `rang/**`; E1–E3 thêm `rang/matrix.mjs` | fixed: E6 nay khai `rang/**`, `tools/**` liên quan, `governance/autonomy.yaml`, `_acceptance/config.yaml`, `.github/**`, `AGENTS.md`, `mk/governance.mk`, `Makefile`, tệp bài kiểm; E1–E3 thêm `matrix.mjs`, `lib.mjs` và tệp phép đo của mình. |
