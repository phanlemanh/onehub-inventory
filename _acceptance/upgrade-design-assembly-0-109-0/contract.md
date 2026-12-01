---
schema_version: 1
feature: Nâng công cụ design-assembly từ 0.76.0 lên 0.109.0 bằng lệnh adopt — một quyết định mới có máy giữ (structure-first), bộ biểu tượng lucide-react được ghi và chủ kho giữ, bài bản sao nông nhận phép kiểm mới; không quyết định cũ nào đổi trạng thái
slug: upgrade-design-assembly-0-109-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, ci, docs]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-01
design_doc: docs/superpowers/specs/2026-12-01-upgrade-design-assembly-0-109-0-design.md
---

# Acceptance Contract: upgrade-design-assembly-0-109-0

## Context

PR #159, nhánh `claude/design-adopt`, cắt từ `main` ở `aebe4210`. Commit `f5ddd56d` (41 tệp) là kết quả lệnh `adopt` của
plugin design-assembly 0.109.0: 26 tệp công cụ, dấu phiên bản, dòng sổ `structure-first`, dòng nguồn bộ biểu tượng
lucide-react và câu hỏi của nó, 3 câu hỏi bộ cắm vào danh sách chờ, bản xuất hệ thiết kế ghi lại, quy tắc cho tác tử
`.claude/rules/design-assembly.md`, một dòng `FALLS_BACK` cho bài bản sao nông. Commit `4ebe5b1e` (2 tệp) ghi lời «giữ» của
chủ kho cho bộ biểu tượng (Manh Phan, 2026-12-01) và một dòng nhật ký wiki.

Nhánh đổi `tools/**`, nên cổng trước khi gộp đòi hồ sơ có chữ ký người. Trên PR, mọi kiểm khác đã xanh, gồm job `quick`
(bản sao nông, chạy cổng design-assembly).

Source input: phiên của chủ kho ngày 2026-12-01 — «/design-assembly:audit», «Chạy trên nhánh mới», «Giữ lucide»,
«Mở vòng ngay»; design doc ở `design_doc`.

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0, và đầu ra có dòng
  `design-assembly: 27 decisions held by 42 checks, each seen failing on a changed copy` và dòng số bài mà ma trận ghim
  (cây hiện tại: `Tests  2996 passed | 2 skipped (2998)`).
- AC-2: Given HEAD, When chạy riêng cổng design-assembly và lệnh tính độ tất định, Then cổng in dòng 27/42 như AC-1, lệnh
  tính in `determinism rate: 65/77 (84%)` cùng `27 held and re-run here, 38 claimed by another check and not re-run`; khi
  `design/theme.json` của một bản chép mất một phép kiểm thì phép đo đỏ vì cổng không in dòng 27/42.
- AC-3: Given `tools/design-assembly/`, `design/tool-stamp.json` và `mk/design-assembly.mk` ở HEAD, When tính mã git từ tên
  và nội dung tệp, Then dấu phiên bản ghi `0.109.0`, thư mục có 64 tệp và mã cây
  `1bd3ffb1ab3b4fcd0f69c7ef3a3422ed23b82456`, dấu ghi cùng mã, `mk/design-assembly.mk` có mã
  `a9af3d808fc7f156d659ada3f6528cfe3482264c` như ở `aebe4210`; và plugin đã cài ghi phiên bản `0.109.0`, sổ phát hành của
  nó ghi đúng mã cây ấy cho 0.109.0, thư mục mẫu công cụ của nó có mã cây ấy, mẫu bước cổng của nó có mã của
  `mk/design-assembly.mk`.
- AC-4: Given hai bản sao — bản sao của `aebe4210` (công cụ 0.76.0 cùng sổ thiết kế của nó) và bản sao của HEAD (công cụ
  0.109.0 cùng sổ thiết kế của nó), When chạy lệnh tính độ tất định ở mỗi bản sao (mỗi lần công cụ tự viết sổ linh kiện
  trước, như `make check`), Then cả hai thoát 0; phía `aebe4210` nói 64/76, phía HEAD nói 65/77; mỗi quyết định trong 76
  quyết định của `aebe4210` có cùng một trạng thái ở hai phía; quyết định duy nhất chỉ có ở HEAD là `structure-first`, ở
  trạng thái held. Khi `design/theme.json` của bản sao `aebe4210` mất phép kiểm của `raw-table` thì phép đo đỏ và gọi tên
  `raw-table`; khi sổ của bản sao HEAD có thêm một quyết định mới thứ hai thì phép đo đỏ.
- AC-5: Given một bản sao của HEAD, When chạy lệnh kiểm tra (audit) của plugin đã cài, Then nó in
  `coverage: 53 of 71 core decisions answered (19 held and re-run here, 27 claimed and not re-run, 7 recorded)`; khi sổ
  quyết định của bản sao mất dòng `error-copy` thì phép đo đỏ với `52 of 71`.
- AC-6: Given `design/decisions.yaml` và `design/theme.json` ở HEAD, When đọc dòng `structure-first` và mục phép kiểm của
  nó, Then dòng có `layer: templates`, `kind: closed`, `check: "tool:tools/design-assembly/check.mjs"`; `design/theme.json`
  có đúng một mục `structure-first` đọc `design/screens.yaml` và `ontology`; và trên một bản chép bỏ mục ấy khỏi
  `design/theme.json`, cổng in `26 decisions held by 41 checks` hoặc báo lỗi gọi tên `structure-first` — phép đo đỏ gọi
  tên `structure-first`.
- AC-7: Given `design/sources/lucide-react.json`, `package-lock.json` và `design/waiting/icon-set-lucide-react.json` ở HEAD,
  When đọc ba tệp và chạy cổng, Then dòng nguồn ghim `lucide-react` đúng phiên bản lockfile ghim (`1.70.0`), giấy phép `ISC`
  đọc từ `node_modules/lucide-react/package.json` ở đúng phiên bản ấy; câu hỏi ghi `answer: keep`, `by: Manh Phan`,
  `on: 2026-12-01`; phép kiểm `owner-calls` của cổng xanh. Trên bản chép mà câu hỏi mất ba khoá trả lời, cổng đỏ với
  `icon-set-lucide-react waits on the owner's answer`; trên bản chép mà dòng nguồn ghim `1.69.0`, phép đo đỏ gọi tên phiên
  bản lệch.
- AC-8: Given HEAD, When chạy bài `tests/ci-ban-sao-nong.test.ts`, và chạy cổng design-assembly trong một bản sao sâu 1 của
  HEAD có remote `origin` (đã khẳng định `git rev-parse --is-shallow-repository` in `true`), Then bài xanh với
  `tools/design-assembly/structure-first.mjs` trong `FALLS_BACK`; cổng trong bản sao nông thoát 0 với dòng 27/42; và trong
  chính bản sao nông ấy, một commit thêm một hành động vào bảng hành động `ontology/actions.yaml` mà không có dòng trong
  `design/structure.yaml` làm cổng đỏ gọi tên `structure-first` — tức phép kiểm tìm được gốc nhánh trên bản sao nông chứ không coi là không có gì để xét. Khi bản
  chép bỏ dòng `FALLS_BACK` ấy thì bài đỏ với `goi lich su git: tools/design-assembly/structure-first.mjs:207`.
- AC-9: Given commit `f5ddd56d` và `4ebe5b1e`, When kê tệp mỗi commit đổi so với cha, Then đúng 41 và 2 tệp của ma trận; và
  từ `aebe4210` tới HEAD, nhánh không đổi tệp nào ngoài các tệp ấy, thư mục
  `_acceptance/upgrade-design-assembly-0-109-0/`, `docs/superpowers/specs/2026-12-01-upgrade-design-assembly-0-109-0-design.md`
  và `docs/superpowers/plans/2026-12-01-upgrade-design-assembly-0-109-0.md`. Khi nhánh đã vào `origin/main`, phép đo chỉ so
  commit và nói đúng điều đó.

## Coverage

Phủ theo tệp của hai commit và từng bên đọc bị đổi. Không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan».

Ma trận tệp viết trước, đủ tên. Commit `f5ddd56d`: 41 tệp = 26 + 1 + 2 + 1 + 1 + 4 + 5 + 1. Commit `4ebe5b1e`: 2 tệp
(`design/waiting/icon-set-lucide-react.json` lần nữa, và `wiki/log/2026-12-01-05-design-adopt-with-design-assembly-0-109.md`).

| Tệp của commit `f5ddd56d` (số tệp), hoặc bên đọc | Tiêu chí, hoặc lý do ngoài phạm vi |
| --- | --- |
| `tools/design-assembly/` (26): `check.mjs`, `contract.mjs`, `governance.mjs`, `owner-calls.mjs`, `patterns.mjs`, `screen-actions-seen.d.mts`, `screen-actions-seen.mjs`, `screen-actions.mjs`, `screen-ledger.mjs`, `screens.mjs`, `sources-ledger.mjs`, `waiting.mjs`, `yaml.mjs` (đổi); `record-states.mjs`, `structure-facts.mjs`, `structure-first.mjs`, `structure-record.mjs`, `structure-rules.mjs`, `adapters/playwright-contrast-states.{mjs,d.mts}`, `adapters/playwright-focus.{mjs,d.mts}`, `adapters/playwright-structure-rules.{mjs,d.mts}`, `adapters/playwright-targets.{mjs,d.mts}` (mới) | AC-3 (cây bằng bản phát hành); AC-1, AC-2 (cổng xanh); AC-4 (không quyết định cũ nào đổi trạng thái); AC-9 |
| `design/tool-stamp.json` (1) | AC-3; AC-9 |
| `design/decisions.yaml`, `design/theme.json` (2) — dòng và mục `structure-first` | AC-6; AC-4 (quyết định mới duy nhất); AC-2 |
| `design/sources/lucide-react.json` (1) | AC-7; AC-9 |
| `design/waiting/` (4): `icon-set-lucide-react.json`, `plug-design-review.json`, `plug-reference.json`, `plug-screen-build.json` | AC-7 (câu hỏi bộ biểu tượng); AC-9 (đúng bốn tệp). Ba câu hỏi bộ cắm chờ chủ kho, không trả lời ở vòng này |
| `DESIGN.md`, `design/export/system/{README.md,assets.json,components.md,tokens.json}` (5) | AC-1 (phép kiểm `design-exports` của cổng đỏ khi bản xuất cũ hơn sổ); AC-9 |
| `tests/ci-ban-sao-nong.test.ts` (1) | AC-8 (bài xanh, cổng trên bản sao nông, đối chứng dương, chiều đỏ); AC-1 |
| `.claude/rules/design-assembly.md` (1) | AC-9 |
| `mk/design-assembly.mk` (không đổi) | AC-3 (bằng mẫu 0.109.0); AC-1 |
| Phép kiểm tra của plugin đọc sổ quyết định | AC-5 (53 trên 71, như lần kiểm tra trước adopt) |
| Job `quick`, `e2e-db` của CI | Ngoài phép đo trên máy: CI chứng trên đúng HEAD đã chấm (Notes); chốt máy là lệnh gộp theo lời ký, chỉ gộp khi CI xanh |
| Cách lệnh `adopt` chạy | Ngoài phạm vi: lệnh nằm ở plugin, có bài kiểm ở kho design-assembly |

## Out of scope

- Hành vi các lệnh `adopt`, `audit`, `decide`, `plugs` của plugin; sửa kho design-assembly.
- Sửa tay `tools/design-assembly/`: lỗi tìm ra ở công cụ là việc của plugin.
- Trả lời 3 câu hỏi bộ cắm và 4 câu hỏi vai màu đang chờ; viết dòng nguồn phông chữ; đóng dòng sổ lỗi lọt ngày 28/11.
- Khoá ReUI làm nguồn khối (PR #160): vòng riêng.
- Đổi tên tầng cũ của 20 dòng sổ.
- Mọi thay đổi giao diện, mã sản phẩm, mô hình dữ liệu hay luật sản phẩm.

## Notes

- Số không phụ thuộc phiên bản công cụ (2996 bài) đọc từ cây hiện tại. Số của cổng ở `aebe4210` với công cụ 0.76.0:
  26 quyết định, 41 phép kiểm, 64/76 (26 held, 38 claimed).
- Số thuộc 0.109.0 (mã cây, số tệp) đọc từ `design/tool-stamp.json` và sổ phát hành của plugin trong bộ nhớ đệm plugin trên
  máy chủ kho (`~/.claude/plugins/cache/design-assembly/design-assembly/0.109.0`). Biến `DA_PLUGIN` trỏ chỗ khác khi chấm
  trên máy khác.
- Gộp `main` vào nhánh thì số bài và danh sách nhánh có thể đổi: một dòng sổ `fix`, tiêu chí giữ nguyên nghĩa.
- Mọi phép đo ở `rang/` suy gốc kho từ vị trí của chính tệp đo và in mã HEAD của cây đã đo trong dòng xanh.
  `rang/two-way.mjs` chạy mỗi phép đo xanh trên vật lành và đỏ với thông điệp ghim trên bản phá.
- Lỗi lượt chấm tìm ra trong `tools/design-assembly/` không sửa tay trên nhánh: vòng dừng và trình chủ kho.
- Cổng Bằng chứng chỉ trình khi job `quick` và `e2e-db` của PR đã xanh trên đúng commit đã chấm.
- Mã đã có trên nhánh trước khi có hồ sơ. Kế hoạch của vòng là kế hoạch đo: viết bộ phép đo và ghim số, không viết thêm mã
  sản phẩm.
- Đợt `dieu-phoi-nen` đang chạy: đường nền và lượt chấm cần khoá của đợt; giám sát đợt xếp chỗ.
- Giới hạn tìm ra ở S3: `structure-first` chỉ thấy hành động mới của bảng hành động. Màn mới hay hành động thêm vào một
  màn thì không: sổ màn của kho đặt tên khoá `vao`/`nut`, còn phép kiểm đọc `entry`/`actions` vì mục của nó trong
  `design/theme.json` không khai `keys`. Đây là ứng viên Known limits ở Cổng Bằng chứng; sửa là việc riêng.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-02:
  - Ngoài-1: sổ quyết định và quy tắc cho tác tử nói luật khai cấu trúc giữ cả màn mới lẫn nút mới, nhưng nó chỉ giữ
    hành động mới của bảng hành động.
  - Ngoài-2: lý do ghi cho ngoại lệ bản sao nông hứa chứng cứ rộng hơn phép đo đã làm; chưa ai chạy trọn bộ kiểm trên
    bản sao nông của môi trường thử.
  - Ngoài-5: thêm màn mới hay nút mới vào màn thì cổng vẫn xanh dù chưa khai cấu trúc, vì mục kiểm không khai tên khoá
    `vao`/`nut` của sổ màn.
  - Ngoài-6: phiên bản bộ biểu tượng lucide chưa có phép kiểm giữ; nâng gói mà quên dòng nguồn thì cổng không báo.
  - Ngoài-7: phép đo «plugin đã cài đúng bản 0.109.0» chỉ xét thư mục mang tên bản ấy, không chứng bản đang dùng thật.
