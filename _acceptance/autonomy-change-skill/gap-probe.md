---
slug: autonomy-change-skill
at: 2026-12-01T07:45:00Z
verdict: findings
p0: 0
p1: 2
p2: 3
---

# Phản biện context sạch

Một tác tử mới (vai chỉ đọc) đọc tài liệu thiết kế, hợp đồng, evals, sổ quyết định, bài học rút từ hồ sơ trước và kế
hoạch đo dưới `rang/`. Nó không đọc mã kho và không chạy lệnh. Cột «Xử lý» ghi việc hồ sơ đã làm sau phản biện, trước
Cổng 1.

## Findings

| Sev | Artifact | Thiếu gì | Kịch bản fail | Thước đo | Xử lý |
| --- | --- | --- | --- | --- | --- |
| P1 | evals | 13 dạng ghi và các dòng chỉ đọc của AC-3 không viết trước vào ma trận; E3 không ghim số bài; không bản phá nào cho bài kiểm thiếu một dạng | Bài kiểm viết thiếu `perl -pi` hay bỏ bài dòng chỉ đọc, vitest vẫn xanh, E3 PASS | Ma trận viết trước; E3 đo từ ngoài theo ma trận; bản phá bỏ một dạng | Đã sửa: `rang/matrix.mjs` có `WRITE_SHAPES` (13) và `READ_LINES` (9); E3 thành `rang/guard-shapes.mjs`, dựng cây thử từ ma trận, đòi đúng `tệp:1: writes under governance/ (<dạng>)` cho từng dạng, không báo dòng đọc, và xanh trên cây không có dạng ghi; `two-way.mjs` thêm bản phá bỏ dạng `perl -pi`, đỏ với lời gọi tên dạng ấy |
| P1 | design | Không nói bài kiểm đọc tệp git theo dõi hay cả hệ tệp; `GUARD_ROOT` chỉ có trong chú thích evals | Bài kiểm quét cả hệ tệp, worktree của phiên dưới `.claude/worktrees/` còn mang skill cũ làm `make check` đỏ ở máy chủ kho; hoặc bài kiểm không đọc `GUARD_ROOT` và E4 đỏ cả hai phía | Đặc tả ghi tệp theo dõi và `GUARD_ROOT`; thêm ca tệp chưa theo dõi | Đã sửa: tài liệu thiết kế và AC-3 ghi rõ chỉ đọc tệp `*.md` git theo dõi dưới `.claude/` của gốc kho hoặc `GUARD_ROOT`; cây thử của E3 có một skill ghi chưa theo dõi dưới `.claude/worktrees/` và đòi không báo nó; `guard-real.mjs` `git add` skill trả lại vào bản sao |
| P2 | contract | Ca đọc chỉ có một ca `governance/` ở phía nguồn; `mv` khỏi `governance/` không thuộc dạng nào | Bài kiểm khớp «có `cp` và có `governance/`» vẫn qua; hoặc bỏ sót `mv governance/x …` | Thêm ca đọc có nguồn dưới `governance/`; nói rõ `mv` | Đã sửa: `READ_LINES` thêm `cp governance/… /tmp/…`, `tee /tmp/… < governance/…`, `sed -i`/`perl -pi` trên tệp `/tmp` có nhắc `governance/`; AC-3 ghi `mv` và lệnh git tính cả khi `governance/` là nguồn, `cp`/`tee`/`>`/`>>`/`sed -i`/`perl -pi` chỉ tính đích |
| P2 | contract | Phép quét tên của AC-2 lệch với thước: danh sách đuôi khác, `.repo-setup.json` không được miễn trong chữ, dò chuỗi con trúng slug của hồ sơ | Bài kiểm mới nhắc tên skill hay slug, E2 đỏ trong khi AC-2 đạt; hoặc người chấm đánh fail vì manifest có tên skill | Hai bên khớp từng chữ; dò tên có ranh giới từ | Đã sửa: AC-2 liệt đúng đuôi của `NAME_EXTS`, miễn `.repo-setup.json` (`NAME_EXEMPT`), nói bài kiểm mới không nhắc tên skill; `skill-gone.mjs` dò bằng `NAME_RE` (ranh giới từ, không tính `autonomy-change-skill`) |
| P2 | evals | Phần «không quay lại» của AC-2 không có đối chứng dương từ `apply.py`; bản phá chỉ ghim câu của phép soi JSON | `apply.py` đặt tệp sẽ tạo lại vào khoá khác, thước không bao giờ đỏ vì nó | Bản phá «manifest bỏ băm» ghim thêm câu do `apply.py` sinh | Đã sửa: bản phá ghim thêm `would bring .claude/skills/autonomy-change/SKILL.md back (created)`; chạy thử ở S3 xác nhận khoá thật của `apply.py` |
