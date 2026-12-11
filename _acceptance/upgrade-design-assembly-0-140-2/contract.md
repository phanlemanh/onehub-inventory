---
schema_version: 1
feature: Nâng công cụ design-assembly từ 0.112.0 lên 0.140.2 bằng lệnh upgrade — 40 tệp công cụ đổi, thêm phép soát release-notes, sổ phát hành và sổ mặc định, khối độ dài trong stylesheet không đổi gì nhìn thấy; không quyết định nào đổi trạng thái
slug: upgrade-design-assembly-0-140-2
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, docs, ui]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-11
design_doc: docs/superpowers/specs/2026-12-11-upgrade-design-assembly-0-140-2-design.md
---

# Acceptance Contract: upgrade-design-assembly-0-140-2

## Context

PR #290, nhánh `chore/design-assembly-upgrade-0-140-2`, cắt từ `main` ở `1c411a0d` (gộp PR #286). Một commit `b36c73d7` là
kết quả lệnh `/design-assembly:upgrade` của plugin 0.140.2 cài trên máy: 40 tệp trong `tools/design-assembly/` đổi (cây
`9e5c8244`, 77 tệp), tem lên 0.140.2, `design/theme.json` thêm phép soát `release-notes` của `ledger-shapes`, hai sổ mới
`design/release-notes.md` và `design/defaults.json`, khối `design-assembly:lengths` trong `src/app/globals.css`, mục mới
trong `.claude/rules/design-assembly.md`, một dòng nhật ký wiki. Bản xem trước của lệnh upgrade: không ledger nào mất
entry, không quyết định nào đổi trạng thái.

Check `gate` của PR đỏ vì `tools/**` thuộc `t3_paths` mà PR chưa có hồ sơ; hồ sơ này là hồ sơ ấy.

Source input: việc giao từ phiên «Design assembly audit» ngày 2026-12-11 («chạy feature-loop T3 cho slug
upgrade-design-assembly-0-140-2 để check gate của PR #290 xanh»); design doc ở `design_doc`.

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0 và đầu ra có dòng
  `design-assembly: 28 decisions held by 47 checks, each seen failing on a changed copy`.
- AC-2: Given một bản sao của HEAD, When chạy cổng design-assembly và lệnh tính độ tất định, Then cổng in dòng 28/47 và
  lệnh tính in `determinism rate: 79/115 (69%)`; trên bản sao mà `design/theme.json` mất phép soát `release-notes`, phép
  đo đỏ và gọi tên dòng cổng đã in, `held by 46 checks`.
- AC-3: Given `tools/design-assembly/`, `design/tool-stamp.json`, `mk/design-assembly.mk` ở HEAD và plugin đã cài, When
  tính mã git từ tên và nội dung tệp, Then thư mục công cụ có 77 tệp, mã cây `9e5c82443e947b4c35c2157a88489859a3d7613a`;
  tem ghi `0.140.2` và cùng mã; bước cổng bằng mẫu của plugin; plugin đã cài ghi `0.140.2`, sổ phát hành của nó ghi mã
  cây ấy cho 0.140.2 và thư mục mẫu công cụ có mã ấy. Phép đo đỏ khi tem ghi `0.112.0`, khi tem ghi mã cây khác, khi một tệp công cụ
  đổi, khi `mk/design-assembly.mk` thêm một dòng, khi không đọc được thư mục plugin.
- AC-4: Given HEAD, When đọc `design/theme.json` và `design/release-notes.md`, Then theme có đúng một phép soát
  `release-notes`, và entry đầu của sổ phát hành là `## 2026-12-11: upgraded to design-assembly 0.140.2`, ghi bước
  `0.112.0 -> 0.140.2`, `tool files: 40` và plugin 0.140.2. Trên cùng một bản sao mà nhánh chính là HEAD và một nhánh
  đổi quy tắc `table-density` của sổ quyết định: không thêm entry thì chính cổng đỏ với
  `release-notes: this branch changes 1 rule(s) (decision:table-density) and adds no entry on top of design/release-notes.md`;
  thêm một entry ở đầu sổ thì cổng xanh; ở bản checkout nông không tới được nhánh chính (như CI lấy một commit) cổng đỏ
  với `release-notes: a shallow checkout, and git could not fetch its branches from origin`, không lặng lẽ cho qua.
  Phép đo đỏ khi theme mất phép soát và khi entry đầu là entry khác.
- AC-5: Given hai bản sao — `1c411a0d` (tem 0.112.0) và HEAD (tem 0.140.2), When lệnh tính độ tất định in trạng thái từng
  quyết định, Then cả 115 quyết định có cùng trạng thái ở hai bên và không quyết định nào mới; trên bản sao HEAD mà
  `design/theme.json` mất các phép soát của `raw-table`, phép đo đỏ với `states: raw-table is held at BASE and claimed at HEAD`.
- AC-6: Given nhánh, When kê tệp đổi từ chỗ nhánh rời `origin/main` tới HEAD, Then mọi tệp thuộc ma trận (thư mục công
  cụ, các tệp upgrade ghi, dòng nhật ký wiki, thư mục hồ sơ, design doc, plan), các tệp upgrade ghi có mặt, số tệp công
  cụ đổi bằng con số `tool files: 40` sổ phát hành ghi và `mk/design-assembly.mk` không đổi; nhánh đã gộp một `main` đi
  trước vẫn xanh; phép đo đỏ khi nhánh đổi một tệp ngoài ma trận, gọi tên tệp ấy.
- AC-7: Given hai bản sao — `1c411a0d` và HEAD, When chạy lệnh kiểm tra (audit) của plugin đã cài, Then cả hai in
  `coverage: 70 of 71 core decisions answered (20 held and re-run here, 35 claimed and not re-run, 15 recorded)`; trên
  bản sao HEAD mà sổ quyết định mất dòng `error-copy`, phép đo đỏ với `audit: HEAD says coverage: 69 of 71`.
- AC-8: Given HEAD, When đọc khối `design-assembly:lengths` của `src/app/globals.css`, `design/defaults.json`, mọi tệp
  mã, stylesheet trong `src/`, và mọi tệp `.js`/`.mjs`/`.cjs`/`.css` của các gói trong `dependencies` cùng các gói mà
  `globals.css` `@import`, Then khối đặt `--list-row: 2.75rem` và `--focus-ring-width: 3px`, sổ mặc định ghi nguồn
  của 2.75rem là `owner-verdicts-2026-12-04` ngày 2026-12-04, và ngoài khối không tệp nào của `src/` mang chuỗi `"table-row"` (bất kể nháy và cách
  truyền: thuộc tính, khoá object, biến), không gói nào mang `data-slot` cạnh `table-row`
  (bộ chọn `[data-slot="table-body"] [data-slot="table-row"]` của khối không khớp phần tử nào) hay dùng một trong hai độ
  dài — khối không đổi gì nhìn thấy. Phép đo đỏ khi một component mang `data-slot="table-row"` (thuộc tính nháy kép,
  nháy đơn, khoá object, qua biến), khi một màn viết `h-(--list-row)`, khi một gói phụ thuộc vẽ hàng mang slot, khi một
  stylesheet được `@import` đọc `--list-row`, khi sổ mặc định ghi giá trị khác, mỗi lần gọi tên tệp.
- AC-9: Given nhánh chạm `src/app/globals.css` (thuộc `design.surface_globs`), When chạy sàn thiết kế của kho
  (`config:executors.design.floor`), Then lệnh thoát 0: không có hex thô trên tệp giao diện mà nhánh chạm. Chính lệnh ấy,
  trên bản sao HEAD có commit thêm hex thô vào `src/app/globals.css` hoặc vào một tệp `src/app/*.tsx`, thoát khác 0 và
  gọi tên tệp, dòng (`hex thô <tệp>:<dòng>`). `src/components/ui` (vendor) ngoài `design.surface_globs` của kho nên
  ngoài sàn — đúng cấu hình kho, không phải lỗ của phép đo.

## Coverage

Hai trục viết tay: tệp lệnh `upgrade` ghi × bên đọc của từng tệp. Không quét hình thái: dòng sổ `descope` «bỏ
coverage-scan».

| Tệp hoặc bên đọc | Tiêu chí |
| --- | --- |
| `tools/design-assembly/` (40 tệp đổi, cây 0.140.2) | AC-3, AC-6 |
| `design/tool-stamp.json` | AC-3, AC-6 |
| `mk/design-assembly.mk` (không đổi) | AC-3, AC-6 |
| `design/theme.json` (phép soát `release-notes`) | AC-4, AC-2, AC-5 |
| `design/release-notes.md` (sổ mới) và nhánh sau này đổi quy tắc | AC-4: chính cổng đỏ, xanh khi có entry, đỏ có lý do ở checkout nông |
| Cổng design-assembly và lệnh tính độ tất định | AC-1, AC-2, AC-5 |
| Lệnh kiểm tra (audit) của plugin đọc sổ quyết định | AC-7 |
| `design/defaults.json` (sổ mới, nguồn của 2.75rem) | AC-8 |
| `src/app/globals.css` (khối độ dài) và các màn, component, gói phụ thuộc, stylesheet được import đọc nó | AC-8, AC-9 (E16 một chiều, E17 hai chiều) |
| `.claude/rules/design-assembly.md` (mục mới cho phiên dựng màn) | AC-6 (có mặt trong ma trận); nội dung là chữ cho tác tử, không có bên đọc máy |
| `wiki/log/2026-12-11-07-n-ng-c-ng-c-design-assembly-trong-kho-t.md` | AC-6 |
| Job `quick` của CI và hai cảnh báo CodeQL | Ngoài phép đo trên máy: CI chứng trên đúng HEAD đã chấm; hai cảnh báo là mục cho người (Notes) |

## Vai × Màn

Hợp đồng không khai màn sản phẩm (`screens: []`): lần nâng không dựng, không đổi màn nào và không đổi ai vào màn nào. Tệp
giao diện duy nhất nó chạm là khối độ dài cuối `src/app/globals.css`, và AC-8 chứng khối ấy không khớp phần tử nào trên
màn nào; mọi vai thấy mọi màn y như trước lần nâng, bảng quyền giữ nguyên.

## Out of scope

- Sửa hay đóng (dismiss) hai cảnh báo CodeQL trong bản copy công cụ (`tools/design-assembly/owner-calls.mjs:366`,
  `tools/design-assembly/waiting.mjs:794`): chủ kho chưa quyết; mục cho người ở Cổng Bằng chứng.
- Bổ sung hai chữ `brandLicenceFrom`, `cell` còn thiếu trong `design/book-words.json` (dòng «left to do» của sổ phát hành).
- Trả lời hai câu mới của `.claude/rules/design-assembly.md` (`primary-action`, `action-not-allowed`): việc của chủ kho
  qua `/design-assembly:decide`, không thuộc lần nâng.
- Đưa chiều cao `--list-row` vào bảng của kho (component `data-slot="table-row"`): việc riêng; ở vòng này khối không đổi
  gì nhìn thấy.
- Sửa kho design-assembly hay hành vi các lệnh của nó.

## Notes

- Số đọc từ cây sau khi nâng lên 0.140.2. Gộp `main` vào nhánh thì số bài có thể đổi: một dòng sổ `fix`, tiêu chí giữ
  nguyên nghĩa.
- Plugin đã cài đọc ở `~/.claude/plugins/cache/design-assembly/design-assembly/0.140.2`; biến `DA_PLUGIN` trỏ chỗ khác
  khi chấm trên máy khác.
- Mọi phép đo ở `rang/` suy gốc kho từ vị trí tệp đo, chạy trên bản sao chung đối tượng, in mã HEAD đã đo. Bản sao của
  ca `release-notes` đặt remote về chính nó, nên cổng đọc nhánh chính trong bản sao dù có `git fetch` hay không.
- Mục cho người ở Cổng Bằng chứng — hai cảnh báo CodeQL trên PR #290, cả hai trong mã của plugin, phân tích cho là báo
  động giả; hồ sơ không sửa và không đóng chúng:
  - `tools/design-assembly/owner-calls.mjs:366` (thoát chuỗi không trọn: chỉ thoát `.`, không thoát `\`): `GITHUB_REPOSITORY`
    đã lọc bằng `^[\w.-]+\/[\w.-]+$` ở dòng 364, nên không chứa `\` hay ký tự regex nào khác ngoài `.`.
  - `tools/design-assembly/waiting.mjs:794` (`.replace("*", "every")` chỉ thay `*` đầu tiên): một quy tắc hợp lệ khớp
    regex `RULE` ở dòng 790–791, và `RULE` chỉ cho đúng một `*` (thực thể `structure:*`), nên không còn `*` thứ hai.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-11:
  - Ngoài-1: trang luật cho tác tử AI nói hàng danh sách đã nhận chiều cao `--list-row`, nhưng chưa hàng nào của kho nhận nó; đưa chiều cao vào bảng là việc riêng.
  - Ngoài-2: phép đo của hồ sơ chạy đỏ thì để lại bản sao kho trong thư mục tạm của máy dev; xoá tay được.
  - Ngoài-3: trong bản sao đo, vài phép soát so nhánh với nhánh chính không thấy thay đổi; cổng thật trên CI không bị ảnh hưởng.
  - Ngoài-4: phép đo độ dài chưa có ca riêng cho độ dày viền focus (`--focus-ring-width`).
