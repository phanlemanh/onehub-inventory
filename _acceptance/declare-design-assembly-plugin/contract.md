---
schema_version: 1
feature: Khai plugin design-assembly cho cả đội bằng lệnh init sau lời chủ kho — .claude/settings.json thêm chợ và bật plugin, bốn câu đã trả lời của hàng chờ thành dòng sổ quyết định; không đổi quyền, móc hay .mcp.json
slug: declare-design-assembly-plugin
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, docs]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-02
design_doc: docs/superpowers/specs/2026-12-02-declare-design-assembly-plugin-design.md
---

# Acceptance Contract: declare-design-assembly-plugin

## Context

PR #163, nhánh `claude/da-inv-declare-plugin`, cắt từ `main` ở `47a61c12`. Commit `9dd85958` là kết quả lệnh `init` của
plugin design-assembly 0.111.0 chạy lại sau lời chủ kho (bản 0.112.0 cài sau đó chạy lại cũng không ghi gì thêm) cho câu `repo-declares` («keep», Manh Phan, 2026-12-02), cộng
một dòng nhật ký wiki. Nhánh chạm `.claude/settings.json` nên thuộc hạng T3 và chủ kho gộp.

Source input: việc do phiên điều phối giao ngày 2026-12-02 (phần 3: «Khai plugin cho cả đội»), lời chủ kho ở Repo
Standards «Chỉ design-assembly khai»; design doc ở `design_doc`.

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0, đầu ra có dòng
  `design-assembly: 27 decisions held by 44 checks, each seen failing on a changed copy` và dòng
  `Tests  2996 passed | 2 skipped (2998)`.
- AC-2: Given `.claude/settings.json` và `.mcp.json` ở `47a61c12` và ở HEAD, When so từng khoá, Then mọi khoá ngoài
  `enabledPlugins` và `extraKnownMarketplaces` (gồm `permissions`, `hooks`) không đổi; `enabledPlugins` chỉ thêm
  `design-assembly@design-assembly: true`; `extraKnownMarketplaces` chỉ thêm `design-assembly` với nguồn
  `{"source":"github","repo":"phanlemanh/design-assembly"}`; `.mcp.json` không đổi; tên `design-assembly@design-assembly`
  khớp tên chợ và tên plugin trong manifest đã cài. Phép đo đỏ khi thêm một quyền (`settings: permissions changed`), khi
  đổi một móc, khi chợ `delivery-loop` mất `ref`, khi chợ trỏ kho khác, khi plugin không bật, khi manifest gọi tên khác.
- AC-3: Given `design/decisions.yaml` và `design/waiting/` ở `47a61c12` và ở HEAD, When đọc, Then sổ giữ nguyên mọi dòng cũ
  và thêm đúng bốn dòng `repo-declares` (`declares:design-assembly`), `plug-reference` (`plug:none`),
  `plug-screen-build` (`plug:rules-page`), `plug-design-review` (`plug:review`), mỗi dòng `layer: governance`,
  `kind: judgment`, `note: "confirmed by Manh Phan on 2026-12-02"`; ở `47a61c12` mỗi câu ấy trên hàng chờ có
  `answer: keep`, `by: Manh Phan`, `on: 2026-12-02`; ở HEAD bốn câu ấy không còn trên hàng chờ. Phép đo đỏ khi một dòng
  ghi người khác, khi một câu đã trả lời còn chờ, và khi một dòng cũ bị sửa.
- AC-4: Given một bản sao của HEAD, When chạy lại `init` của plugin đã cài, Then lệnh không ghi byte nào; trên bản sao mà
  tệp quyền, sổ và hàng chờ trở về như `47a61c12`, phép đo đỏ với
  `again: init run again on HEAD with the same answer writes` kèm tên cả ba nơi; trên bản sao chỉ sổ trở về, phép đo
  đỏ vì `init` mở lại câu `repo-declares` trên hàng chờ.
- AC-5: Given nhánh, When kê tệp đổi từ chỗ nhánh rời `origin/main` tới HEAD, Then mọi tệp thuộc ma trận (tệp quyền, sổ
  quyết định, bốn câu hàng chờ, dòng nhật ký wiki, thư mục hồ sơ, design doc, plan); nhánh đã gộp một `main` đi trước vẫn
  xanh; phép đo đỏ khi nhánh đổi một tệp ngoài ma trận, gọi tên tệp ấy.

## Coverage

Hai trục viết tay: tệp lệnh `init` ghi × bên đọc của từng tệp. Không quét hình thái: dòng sổ `descope` «bỏ
coverage-scan» (câu hỏi cho chủ kho ở Cổng Phạm vi).

| Tệp hoặc bên đọc | Tiêu chí |
| --- | --- |
| `.claude/settings.json` — Claude Code đọc khi mở kho | AC-2, AC-4 |
| `.claude/settings.json` — bài quyền của kho (`tests/permissions.test.ts` trong make check) | AC-1, AC-2 |
| `.mcp.json` (không đổi) | AC-2 |
| `design/decisions.yaml` — cổng design-assembly, status, audit của plugin | AC-1, AC-3 |
| `design/waiting/` — status, lệnh decide của plugin | AC-3, AC-4 |
| `init` chạy lại lần sau | AC-4 |
| `wiki/log/2026-12-02-04-khai-plugin-design-assembly-cho-c-i-qua.md` | AC-5 |
| Job `quick` của CI | Ngoài phép đo trên máy: CI chứng trên đúng HEAD đã chấm |

## Out of scope

- Ghim bản chợ design-assembly (`ref`): `init` không ghi; ghi làm chỗ hụt của công cụ.
- Khai thêm plugin hay máy chủ ngoài (mobbin, reui, figma…): lời chủ kho là chỉ design-assembly.
- Nâng tem công cụ: PR #162, hồ sơ riêng.
- Sửa kho design-assembly hay hành vi lệnh `init`.

## Notes

- Số đọc từ cây ở `9dd85958`. Gộp `main` vào nhánh thì số bài có thể đổi: một dòng sổ `fix`, tiêu chí giữ nguyên nghĩa.
- Plugin đã cài đọc ở `~/.claude/plugins/cache/design-assembly/design-assembly/0.112.0`; biến `DA_PLUGIN` trỏ chỗ khác
  khi chấm trên máy khác.
- Mọi phép đo ở `rang/` suy gốc kho từ vị trí tệp đo, chạy `init` chỉ trên bản sao chung đối tượng.
- Lượt chấm chạy ở bản chép ngoài kho `~/dev/onehub-inventory-cham-da` (phiên ngoài đợt).
- PR chạm `.claude/settings.json`: chủ kho gộp.
- Kho nguồn `phanlemanh/design-assembly` công khai (đọc qua API GitHub ngày 2026-12-02), nên người trong đội cài được không
  cần quyền riêng. Không có eval: đọc độ hiển thị cần mạng, bộ chấm chạy không mạng.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-02:
  - Ngoài-1: Mục khai nguồn plugin không ghim bản, nên ai mở kho cũng nhận bản mới nhất của design-assembly lúc ấy, không qua duyệt.
  - Ngoài-2: Dòng nhật ký wiki của việc này trỏ tên nhánh thay vì số PR.
