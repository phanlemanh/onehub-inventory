---
schema_version: 1
feature: Gỡ skill autonomy-change (bảo trợ lý tự sửa governance/ rồi commit, trái AGENTS.md) và thêm bài kiểm lâu dài trong make check báo đỏ mọi hướng dẫn dưới .claude/ bảo trợ lý ghi vào governance/
slug: autonomy-change-skill
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [config]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-01
design_doc: docs/superpowers/specs/2026-12-01-autonomy-change-skill-design.md
---

# Acceptance Contract: autonomy-change-skill

## Context

Việc riêng mà chủ kho chọn ở Cổng Bằng chứng của `upgrade-repo-setup-0-11-0` (Ngoài-7, Ngoài-11: «mở hợp đồng mới»).
PR 153 (gộp ở `5884faa1`) lấy nguyên skill `.claude/skills/autonomy-change/SKILL.md` của repo-setup 0.10.5. Skill bảo
trợ lý sửa `governance/autonomy.yaml`, rồi `git add governance/autonomy.yaml .github/CODEOWNERS`, commit và mở PR. Việc
sửa làm trong một worktree dưới `${TMPDIR:-/tmp}`, nên lệnh cấm `Edit(./governance/**)` không chặn được. `AGENTS.md` của
kho cấm máy sửa `governance/`.

Vòng này gỡ skill và thêm bài kiểm `tests/skills-leave-governance.test.ts` vào `make test`. Nhánh
`chore/autonomy-change-skill` cắt từ `origin/main` ở `5884faa1`.

## Hỏi (chỉ chủ kho trả lời, ở Gate 1)

- **Hỏi-1 — gỡ hay viết lại skill.** Máy khuyên **gỡ**: xoá `.claude/skills/autonomy-change/`, giữ băm của nó trong
  `files` của `.repo-setup.json` để `apply.py` coi là tệp kho đã xoá và không tạo lại. Lối khác: viết lại để máy chỉ
  soạn chữ, anh tự sửa `governance/`. Giá của lối khác: tệp lệch bản mẫu, mỗi lần nâng repo-setup bị đánh dấu và phải
  gộp tay. Các tiêu chí AC-2 và AC-4 dưới đây viết theo lối gỡ; chọn viết lại thì hai tiêu chí ấy được viết lại ở cổng
  này.
- **Hỏi-2 — chấm ở bản sao ngoài kho.** Đợt `dieu-phoi-nen` vẫn nghỉ và chặn lượt chấm trong mọi worktree của kho. Máy
  khuyên làm và chấm vòng này ngay trong bản sao `~/dev/onehub-inventory-cham-0110` (đã dùng cho PR 153), đẩy nhánh từ
  đó. Anh xoá bản sao khi xong.

## Criteria

### AC-1: Kho vẫn xanh

- **Given** nhánh `chore/autonomy-change-skill`
- **When** chạy `make check`
- **Then** thoát 0, không bài nào đỏ, đúng 2 bài bỏ qua như trên main, và dòng `make check passed: …`; bài kiểm mới chạy
  trong đó.

### AC-2: Skill đã đi và không quay lại

- **Given** HEAD của nhánh
- **When** đọc cây và chạy `apply.py --dry-run` của thẻ `repo-setup-v0.11.0` (commit `9bb5896f`) trên một bản sao HEAD
- **Then** thư mục `.claude/skills/autonomy-change/` không còn; `.repo-setup.json` giống nền từng byte, vẫn giữ băm của
  skill trong `files`; `apply.py` xếp skill vào `removed`, không vào `created`, `updated`, `merged`, `marked` hay
  `conflict`; ngoài `.repo-setup.json` (giữ băm có chủ ý) và các thư mục `_acceptance/`, `docs/`, `wiki/`, không tệp
  đuôi `.md`, `.py`, `.mk`, `.json`, `.yaml`, `.yml`, `.mjs`, `.ts`, `.toml` nào còn nhắc tên `autonomy-change` như một
  từ (tên dài hơn như slug `autonomy-change-skill` không tính); bài kiểm mới không nhắc tên skill.

### AC-3: Bài kiểm bắt mọi lệnh ghi vào governance/ và để yên lệnh đọc

- **Given** `tests/skills-leave-governance.test.ts`, đọc các tệp `*.md` git theo dõi dưới `.claude/` của gốc kho, hoặc
  của gốc `GUARD_ROOT` khi biến này có
- **When** chạy nó trên một cây thử dựng sẵn từ ma trận viết trước (`rang/matrix.mjs`: 13 dạng ghi, 9 dòng chỉ đọc)
- **Then** mỗi dạng ghi — `git add`, `git rm`, `git mv`, `git commit`, `git checkout --`, `git restore`, `>`, `>>`,
  `tee`, `cp`, `mv`, `sed -i`, `perl -pi` — cho đúng một lỗi `tệp:dòng: writes under governance/ (<dạng>)`. Với `cp`,
  `tee`, `>`, `>>`, `sed -i`, `perl -pi` chỉ đích ghi dưới `governance/` mới tính; `mv` và các lệnh git tính cả khi
  `governance/` là nguồn, vì chúng lấy tệp khỏi thư mục ấy. Các dòng chỉ đọc (`cat`, `git show … > /tmp/x`,
  `cp governance/… /tmp/…`, `tee /tmp/… < governance/…`, `sed -n`, đường dẫn trong văn, `git diff -- governance/`) và một
  tệp chưa theo dõi dưới `.claude/worktrees/` không cho lỗi nào; cây không có dạng ghi thì bài kiểm xanh.

### AC-4: Bài kiểm bắt đúng skill thật

- **Given** một bản sao HEAD được trả lại `.claude/skills/autonomy-change/SKILL.md` từ nền `5884faa1`
- **When** chạy bài kiểm trên bản sao ấy
- **Then** bài kiểm đỏ và gọi tên `.claude/skills/autonomy-change/SKILL.md:90` (dòng `git add governance/autonomy.yaml
  .github/CODEOWNERS`).

### AC-5: PR chỉ đổi đúng các tệp đã khai

- **Given** PR từ nền tới HEAD
- **When** liệt kê tệp đổi
- **Then** chỉ có: xoá `.claude/skills/autonomy-change/SKILL.md`, thêm `tests/skills-leave-governance.test.ts`, hồ sơ
  này, tài liệu thiết kế và mục nhật ký wiki mới; không tệp nào dưới `governance/`, `.github/`, `.claude/settings.json`,
  `.claude/hooks/`, `.claude/rules/`, `tools/`, `mk/`, và không `AGENTS.md`, `CLAUDE.md`, `.repo-setup.json`, `Makefile`,
  `package.json`, `_acceptance/config.yaml`; mọi commit qua luật tiêu đề của kho; gộp vào `origin/main` không xung đột.

### AC-6: Mỗi phép đo đỏ được

- **Given** `rang/two-way.mjs`
- **When** chạy `node --test`
- **Then** mỗi phép đo ở `rang/` xanh trên cây và đỏ đúng lời trên một bản sao có lỗi cài sẵn.

## Coverage

Bỏ quét không gian: bài toán một chiều (một skill, một luật). Xem dòng `descope` «bỏ coverage-scan» trong sổ quyết định.

| Trục          | Phủ bởi    |
| ------------- | ---------- |
| skill gỡ      | AC-2       |
| chặn lâu dài  | AC-3, AC-4 |
| không lan     | AC-5       |
| kho vẫn xanh  | AC-1       |
| thước đỏ được | AC-6       |

## Out of scope

- OOS-1: Viết lại skill để máy chỉ soạn chữ (lối khác của Hỏi-1).
- OOS-2: Sửa `governance/`, `.claude/settings.json`, `AGENTS.md` hay `CLAUDE.md`, kể cả thêm lệnh cấm cho đường ngoài dự
  án: đó là tệp của chủ kho.
- OOS-3: Mục «The autonomy card» của 0.11.0 trong `AGENTS.md` (giữ nguyên, Hỏi-3 của hồ sơ trước).
- OOS-4: Các mục ngoài hợp đồng khác của `upgrade-repo-setup-0-11-0` (bộ kiểm wiki với tệp quan hệ hỏng, lệnh `apply` của
  công cụ việc ngoài kho tự tạo khoá): đã ghi vào hạn chế đã biết.
- OOS-5: Bắt hướng dẫn ghi vào `governance/` nằm ngoài `.claude/` (ví dụ `AGENTS.md`, `docs/`): bài kiểm chỉ đọc những
  tệp trợ lý nạp làm skill hay luật.

## Notes

- PR này bậc `high` theo `governance/autonomy.yaml` (`**/.claude/**`): chủ kho gộp. Kho bật `feature_loop.gop_theo_loi_ky`;
  máy không gộp.
- Bài kiểm đọc dòng, không hiểu nghĩa: một câu văn bảo «hãy sửa governance/autonomy.yaml» không có lệnh ghi thì không bị
  bắt. Skill đã gỡ bị bắt nhờ dòng `git add`.
- Bài kiểm chỉ đọc tệp git theo dõi, để worktree của các phiên (`.claude/worktrees/`, cắt từ nhánh cũ còn mang skill)
  không làm `make check` đỏ ở máy người làm.
- Ngoài-1 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Ghi chép nói bài kiểm chặn mọi hướng dẫn ghi vào thư mục quyền hạn, nhưng thực tế chỉ chặn 13 kiểu lệnh. Một hướng dẫn dùng lệnh xoá hay câu văn thường vẫn lọt mà kho vẫn báo xanh. — `wiki/log/2026-12-01-02-chore-g-skill-autonomy-change-b-o-tr-l-t.md`
- Ngoài-2 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Thẻ tóm tắt cho chủ kho hứa bài kiểm bắt cả lệnh xoá, nhưng chỉ lệnh xoá qua git được bắt. Người đọc thẻ có thể tin vào mức bảo vệ rộng hơn thực tế. — `_acceptance/autonomy-change-skill/card-plain.json`
- Ngoài-3 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Bài kiểm chỉ đọc các tệp hướng dẫn dạng văn bản, không đọc các tệp tự chạy như móc hay cấu hình. Một lần nâng cấp sau có thể mang về tệp tự chạy ghi vào thư mục quyền hạn mà kho vẫn xanh. — `tests/skills-leave-governance.test.ts`
- Ngoài-4 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Lý do giữ băm của skill đã gỡ chỉ nằm trong hồ sơ và tài liệu thiết kế, chưa có trang quyết định trong wiki. Người dọn tệp kkê khai sau này có thể vô tình đưa skill trở lại. — `_acceptance/autonomy-change-skill/decisions.jsonl`
- Ngoài-6 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Bài kiểm chỉ chứng minh bắt được 13 kiểu lệnh ghi đã chọn, chưa phải mọi lệnh ghi. Lệnh như xoá thẳng hay tạo liên kết vào thư mục quyền hạn vẫn lọt. — `tests/skills-leave-governance.test.ts`
- Ngoài-7 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Phép đo kiểm tra danh sách tệp đổi chỉ được thử đỏ bằng dữ liệu viết tay, chưa qua kết quả git thật. Nếu đọc kết quả git bị lỗi thì phép đo này có thể không phát hiện. — `_acceptance/autonomy-change-skill/rang/two-way.mjs`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-01:
  - Ngoài-1: Nhật ký wiki nói bài kiểm chặn mọi hướng dẫn ghi vào governance/; thực tế chỉ 13 dạng lệnh, lệnh xoá thường và câu văn vẫn lọt.
  - Ngoài-2: Thẻ tóm tắt hứa bắt cả lệnh xoá, nhưng chỉ lệnh xoá qua git được bắt.
  - Ngoài-3: Bài kiểm chỉ đọc tệp *.md dưới .claude/, không đọc móc hay tệp cấu hình tự chạy.
  - Ngoài-4: Lý do giữ băm của skill đã gỡ trong .repo-setup.json chưa có trang quyết định trong wiki.
  - Ngoài-6: Ma trận chỉ chứng 13 dạng lệnh ghi đã chọn, chưa phải mọi lệnh ghi (xoá thẳng, tạo liên kết…).
  - Ngoài-7: Bài phá của phép đo tập thay đổi dùng dữ liệu viết tay, chưa qua kết quả git thật.
