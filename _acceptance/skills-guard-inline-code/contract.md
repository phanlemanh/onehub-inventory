---
schema_version: 1
feature: Bài kiểm skills-leave-governance báo cả lệnh cp, sed -i, perl -pi ghi vào governance/ khi lệnh nằm trong mã nội dòng giữa câu văn (Ngoài-5 của autonomy-change-skill)
slug: skills-guard-inline-code
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [config]
status: machine-cleared
approved_by:
approved_at:
veto_state: mo
veto_opened_at: 2026-12-01T12:46:39Z
design_doc: docs/superpowers/specs/2026-12-01-skills-guard-inline-code-design.md
---

# Acceptance Contract: skills-guard-inline-code

## Context

Việc riêng mà chủ kho chọn ở Cổng Bằng chứng của `autonomy-change-skill` (Ngoài-5, dòng sổ `d-20261201T095430Z-22`:
«mở hợp đồng mới»). PR 155 (gộp ở `fcd94376`) thêm bài kiểm lâu dài `tests/skills-leave-governance.test.ts`: nó đọc
mọi tệp `*.md` git theo dõi dưới `.claude/` và báo đỏ một dòng bảo trợ lý ghi vào `governance/`.

Ba dạng `cp`, `sed -i`, `perl -pi` chỉ tính khi đường `governance/…` là đối số cuối của lệnh, theo sau là hết dòng hoặc
một dấu ngăn lệnh. Khi lệnh nằm trong mã nội dòng giữa câu văn, ví dụ «Run `` `sed -i 's/a/b/' governance/autonomy.yaml` ``
then …», dấu backtick đóng và chữ sau nó làm khớp hỏng: dòng ấy lọt.

Vòng này cho bài kiểm đọc thêm nội dung từng đoạn mã nội dòng như một dòng lệnh riêng. Cách đọc cả dòng giữ nguyên, nên
không dạng nào đang bắt được bị mất. Nhánh cắt từ `origin/main` ở `fcd94376`.

## Criteria

### AC-1: Kho vẫn xanh

- **Given** nhánh của vòng
- **When** chạy `make check`
- **Then** thoát 0, không bài nào đỏ, đúng 2 bài bỏ qua như trên main, có dòng `make check passed: …`, và
  `tests/skills-leave-governance.test.ts` chạy trong đó.

### AC-2: Lệnh ghi trong mã nội dòng bị báo

- **Given** một cây thử dựng sẵn, mỗi dòng của `INLINE_WRITES` (`rang/matrix.mjs`, 7 dòng: `cp`, `sed -i`, `perl -pi`
  trong `` `…` `` giữa câu văn, sau dấu gạch đầu dòng, trong `` ``…`` `` hai backtick, và một dòng có một đoạn mã chỉ
  đọc rồi hai đoạn mã ghi khác dạng) là một skill git theo dõi, cộng một dòng đối chứng `BASE_CONTROL` mà nền đã bắt
- **When** chạy bài kiểm với `GUARD_ROOT` trỏ cây ấy
- **Then** bài kiểm đỏ và báo mỗi dòng một lần `tệp:1: writes under governance/ (<dạng>)`, dạng là dạng trong ma trận
  (dòng nhiều đoạn mã ghi mang dạng của đoạn ghi đầu), không báo tệp ấy với dạng hay dòng khác; bài kiểm của nền
  (`fcd94376`) chạy trên cùng cây báo dòng đối chứng theo tên `cp` và không báo dòng nào trong bảy dòng ấy.

### AC-3: Mã nội dòng chỉ đọc không bị báo

- **Given** một cây thử chỉ có các dòng `INLINE_READS` (6 dòng: `cp governance/… /tmp/…`, `sed -n`, `perl -ne`, một đoạn
  mã ghi `/tmp/` đứng cạnh một đoạn mã chỉ nêu tên `governance/…`)
- **When** chạy bài kiểm với `GUARD_ROOT` trỏ cây ấy
- **Then** bài kiểm xanh và không nêu tệp nào.

### AC-4: Không dạng nào đang bắt được bị mất

- **Given** HEAD của nhánh
- **When** chạy hai phép đo của hồ sơ `autonomy-change-skill`: `rang/guard-shapes.mjs` (13 dạng ghi, 9 dòng chỉ đọc) và
  `rang/guard-real.mjs --base 5884faa1` (skill thật bị gỡ)
- **Then** cả hai thoát 0 với đúng dòng xanh của chúng: 13 dạng vẫn bị báo theo tên, 9 dòng chỉ đọc vẫn yên, skill thật
  vẫn bị báo ở `.claude/skills/autonomy-change/SKILL.md:90`.

### AC-5: Hành vi mới có ca kiểm trong make check

- **Given** `tests/skills-leave-governance.test.ts` ở HEAD
- **When** chạy riêng tệp ấy bằng vitest với báo cáo chi tiết
- **Then** mỗi dòng của `INLINE_WRITES` là tên một ca «reports … inside inline code» đạt, mỗi dòng của `INLINE_READS` là
  tên một ca «leaves a read alone» đạt, 13 ca «reports <dạng>» và 9 ca «leaves a read alone» của nền (ma trận của
  `autonomy-change-skill`) vẫn có và đạt, và không ca nào đỏ hay bị bỏ qua.

### AC-6: PR chỉ đổi đúng các tệp đã khai

- **Given** PR từ nền `fcd94376` tới HEAD
- **When** liệt kê tệp đổi
- **Then** chỉ có: sửa `tests/skills-leave-governance.test.ts`, hồ sơ này, tài liệu thiết kế, kế hoạch và mục nhật ký
  wiki mới; không tệp nào dưới `governance/`, `.github/`, `.claude/`, `tools/`, `mk/`, `_acceptance/autonomy-change-skill/`
  và không `AGENTS.md`, `CLAUDE.md`, `PRODUCT-INVARIANTS.md`, `.repo-setup.json`, `Makefile`, `package.json`,
  `_acceptance/config.yaml`; mọi commit qua luật tiêu đề của kho; gộp vào `origin/main` không xung đột.

### AC-7: Mỗi phép đo đỏ được

- **Given** `rang/two-way.mjs`
- **When** chạy `node --test`
- **Then** mỗi phép đo mới ở `rang/` xanh trên cây và đỏ đúng lời trên một bản sao git có lỗi cài sẵn: bài kiểm chỉ đọc
  cả dòng (lệnh ghi trong mã nội dòng lọt — cả `inline-shapes` lẫn `unit-cases` đỏ), bài kiểm báo mọi đoạn mã nêu
  `governance/` (dòng chỉ đọc bị báo), một ca kiểm nội dòng bị bỏ khỏi tệp bài kiểm, một commit sửa `governance/`.

## Coverage

Bỏ quét không gian: bài toán một chiều (một bài kiểm, một chỗ hở). Xem dòng `descope` «bỏ coverage-scan» trong sổ quyết
định.

| Trục                | Phủ bởi |
| ------------------- | ------- |
| ghi trong mã bị bắt | AC-2    |
| đọc trong mã yên    | AC-3    |
| không mất dạng cũ   | AC-4    |
| có ca trong kho     | AC-5    |
| không lan           | AC-6    |
| kho vẫn xanh        | AC-1    |
| thước đỏ được       | AC-7    |

## Out of scope

- OOS-1: Các hạn chế khác đã ghi ở Known limits của `autonomy-change-skill` (lệnh xoá thường, tạo liên kết, câu văn không
  có lệnh, tệp móc và cấu hình tự chạy, tệp ngoài `.claude/`).
- OOS-2: Cờ `perl` gộp có chữ số, như `perl -0pi`: dạng `perl -pi` chỉ nhận chữ cái trước `i`. Chỗ hở này không liên
  quan tới mã nội dòng.
- OOS-3: Dòng chỉ đọc mà cách đọc cả dòng của nền đã báo nhầm, như một lệnh `sed -i` vào `/tmp/` đứng trước tên
  `governance/…` ở cuối câu: vòng này không đổi cách đọc cả dòng.
- OOS-4: Sửa `governance/`, `.claude/`, `AGENTS.md` hay hồ sơ đã ký `autonomy-change-skill`.
- OOS-5: Đoạn mã nội dòng vắt qua xuống dòng (CommonMark cho phép), và backtick lẻ làm lệch cách ghép cặp: bài kiểm đọc
  từng dòng, nên «Run `` `sed -i 's/a/b/' `` » xuống dòng «`` governance/autonomy.yaml` `` then commit.» vẫn lọt.

## Notes

- Bài kiểm đọc dòng, không hiểu nghĩa. Một đoạn mã nội dòng tự nó trông như lệnh ghi vào `governance/` thì bị báo, kể cả
  khi câu văn quanh nó nói «đừng chạy».
- Ngoài-1 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Tài liệu thiết kế còn ghi số ca kiểm cũ (5 thay vì 7) và chưa nhắc một ca mới. Người dùng cuối không bị ảnh hưởng, chỉ người đọc tài liệu có thể hiểu sai. — `docs/superpowers/specs/2026-12-01-skills-guard-inline-code-design.md`
- Ngoài-2 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Thay đổi này cần một người duyệt và ký hồ sơ trước khi gộp, không tự gộp được. Nếu mô tả sai là tự gộp thì người duyệt có thể bỏ sót bước này. — `_acceptance/skills-guard-inline-code/contract.md`
- Ngoài-3 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Tài liệu thiết kế ghi sai số ca kiểm (5 thay vì 7). Hành vi thật của bài kiểm vẫn đúng, chỉ có chữ trong tài liệu lệch. — `docs/superpowers/specs/2026-12-01-skills-guard-inline-code-design.md`
- Ngoài-4 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Khi một dòng có nhiều lệnh ghi, bài kiểm báo tên dạng của lệnh nào chưa được phép đo chứng minh chắc chắn. Nếu sai thì chỉ nhãn dạng trong thông báo lệch, dòng vi phạm vẫn bị báo. — `_acceptance/skills-guard-inline-code/rang/matrix.mjs`
- Ngoài-5 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Một ca kiểm phụ chưa chứng minh được thứ tự đọc dòng trước hay đoạn mã trước. Bài kiểm vẫn báo đúng các lệnh ghi đã khai. — `tests/skills-leave-governance.test.ts`
- Ngoài-6 (máy định tuyến 2026-12-01, đề xuất S4 known-limits): Phép đo các dòng chỉ đọc có thể xanh dù bài kiểm không đọc gì, vì không có dòng đối chứng đi kèm. Một lỗi kiểu này vẫn bị phép đo cài lỗi sẵn bắt ở chỗ khác. — `_acceptance/skills-guard-inline-code/rang/inline-shapes.mjs`
