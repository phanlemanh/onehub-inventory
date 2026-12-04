---
slug: upgrade-repo-setup-0-11-0
at: 2026-12-01T04:20:00Z
verdict: findings
p0: 0
p1: 3
p2: 2
---

# Phản biện context sạch

Một tác tử mới (vai chỉ đọc) đọc tài liệu thiết kế, hợp đồng, evals, sổ quyết định, các bài học rút từ hồ sơ trước, và
kế hoạch đo dưới `rang/`. Nó không đọc mã kho và không chạy lệnh nào. Cột «Xử lý» ghi việc hồ sơ đã làm sau phản biện,
trước Cổng 1.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | Bộ xếp hạng mới (`tools/autonomy.py` 0.11.0) chạy trên luật hạng cũ mà kho giữ; chỉ đo hạng của chính PR này | Bộ xếp hạng mới đọc luật cũ khác đi, một PR sau chạm CI, migration hay `governance/` bị xếp `low` mà mọi eval vẫn xanh | So hạng của bộ xếp hạng ở nền và ở HEAD trên cùng luật, nhiều tập đường; bài phá | Đã sửa: thêm AC-7 và E7 (`tier-same.mjs`): hai bản cho cùng hạng và lý do cho 5.833 tệp, cùng hạng cho sáu tập đường (CI, `governance/`, migration là `high`), tệp bài bị xoá, bot nâng phụ thuộc, lỗi chính sách và CODEOWNERS; bài phá đọc `low` thành `medium` đỏ đúng lời. Phía 0.11.0 của tệp luật chỉ đổi chú thích |
| P1 | evals | Phép quét «không ai gọi `ontology_checks.py`» bỏ qua `*.md`, trong khi lần nâng đổi skill, README và mẫu PR | Một skill bảo tác tử chạy bộ kiểm 127 lỗi, mọi PR đụng mô hình bị chặn, E3 vẫn xanh | Quét cả `*.md`; bài phá chèn lệnh vào một SKILL.md | Đã sửa: `kept.mjs` quét cả `*.md` (hôm nay không tệp nào gọi); thêm bài phá chèn `python3 tools/ontology_checks.py` vào skill `review-change`, đỏ với lời «is called by .claude/skills/review-change/SKILL.md» |
| P1 | contract | Dòng sổ «chấm sau khi làm» dựa vào câu trích của hồ sơ 0.10.3, câu ấy chỉ quyết cho vòng đó [nang-kit-3-3-0#F2] [migration-vai-chu-khong-sieu-cap#F1] | Cổng 1 duyệt luôn thứ tự làm như thể chủ kho đã quyết | Đổi căn cứ sang một lối có lối chết kiểm được, hoặc thành câu hỏi | Đã sửa: dòng mới (`supersedes` dòng cũ) đổi sang căn cứ một-lối: `apply.py` tất định, E2 đòi 19 tệp và manifest giống từng byte, nên dựng lại nhánh sau Cổng 1 cho đúng các byte đang chấm |
| P2 | contract | Dòng «giữ AGENTS.md» trích câu nói về `governance/`, không về AGENTS.md; lối lấy một phần chưa chết | Quyết định của chủ kho bị máy ghi là máy quyết | Căn cứ thật, hoặc câu hỏi | Đã sửa: thành Hỏi-3 (`chi-nguoi`, dòng mới `supersedes` dòng cũ): giữ nguyên, hay lấy riêng mục thẻ tự chủ. Hợp đồng nêu ba phần của phía 0.11.0, trong đó phần đổi luật CI/governance là nới luật |
| P2 | evals | E1 ghim số bài; E2 và E4 ghim nền cố định, trong khi nhánh có thể gộp main trước lượt chấm | Main đi tiếp, số bài đổi hay một tệp lấy về đổi, nghiệm thu đỏ mà không có lỗi thật | Ghim điều cần giữ; dùng `merge-base` | Đã sửa: E1 ghim 0 đỏ và đúng 2 bài bỏ qua, số hôm nay chỉ ghi để đối chiếu; `apply-again`, `kept`, `wiki-lint`, `tier-same` dùng `git merge-base HEAD origin/main`. Hôm nay `origin/main` vẫn là nền `d6f095ec` |
