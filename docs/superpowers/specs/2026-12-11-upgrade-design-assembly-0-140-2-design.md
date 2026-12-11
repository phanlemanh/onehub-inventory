# Nâng công cụ design-assembly 0.112.0 lên 0.140.2 — thiết kế hồ sơ nghiệm thu

Ngày: 2026-12-11 · Hồ sơ: `_acceptance/upgrade-design-assembly-0-140-2/` · PR #290

## Việc gì

Phiên «Design assembly audit» đã chạy `/design-assembly:upgrade` trên nhánh `chore/design-assembly-upgrade-0-140-2`
(commit `b36c73d7`, cắt từ `main` ở `1c411a0d`). Lệnh ghi:

- 40 tệp trong `tools/design-assembly/`; thư mục thành cây `9e5c8244` (77 tệp) của plugin 0.140.2. `mk/design-assembly.mk`
  không đổi.
- `design/tool-stamp.json` lên 0.140.2.
- `design/theme.json` thêm phép soát `release-notes` vào `ledger-shapes`: từ nay một nhánh đổi quy tắc (dòng sổ quyết
  định, dòng sổ cấu trúc, lựa chọn của blueprint, tem) mà không thêm entry ở đầu `design/release-notes.md` thì cổng đỏ.
  Nhánh chính chưa có sổ phát hành, nên với chính PR này phép soát chưa so gì.
- Hai sổ mới: `design/release-notes.md` (entry đầu cho lần nâng) và `design/defaults.json` (bốn mặc định, mỗi cái kèm
  nguồn; `--list-row: 2.75rem` theo lời chủ kho ngày 4/12).
- Khối `design-assembly:lengths` cuối `src/app/globals.css`: hai biến độ dài và một luật chiều cao cho
  `[data-slot="table-body"] [data-slot="table-row"]`.
- Mục mới trong `.claude/rules/design-assembly.md` cho phiên dựng màn; một dòng nhật ký wiki.

Check `gate` của PR đỏ vì `tools/**` thuộc `t3_paths`. Vòng T3 này dựng hồ sơ để PR mang bằng chứng đã ký.

## Cách đo

Theo khuôn hồ sơ `upgrade-design-assembly-0-112-0` (cổng, cây công cụ, trạng thái quyết định, audit của plugin, danh
sách tệp), mỗi phép đo một lệnh trong `rang/do.mjs`, mỗi lệnh có cặp hai chiều trên cùng bản sao trong `rang/two-way.mjs`.
Hai phép đo thay phép đo `pin` của khuôn, vì 0.140.2 không đổi `icon-set-pin`:

- `notes` (AC-4): phép soát `release-notes` có mặt một lần, entry đầu của sổ phát hành đúng lần nâng. Chiều hai của
  chính cổng dựng trên một bản sao mà nhánh chính là HEAD (có sổ phát hành) và một nhánh đổi quy tắc `table-density`:
  không thêm entry thì cổng đỏ với thông điệp của phép soát, thêm entry thì xanh. Bản sao đặt remote về chính nó để cổng
  đọc nhánh chính tại chỗ, có fetch hay không. Thêm một ca: bản checkout nông không tới được remote (như CI lấy
  một commit) — cổng phải đỏ và nói vì sao, không lặng lẽ cho qua.
- `lengths` (AC-8): khối độ dài không đổi gì nhìn thấy. Không tệp nào trong `src/` mang chuỗi `"table-row"` dưới bất
  kỳ dạng nào (thuộc tính, khoá object, biến), không gói nào trong `dependencies` hay được `globals.css` `@import` mang
  `data-slot` cạnh `table-row` (bảng của kho là data-grid của ReUI, slot `data-grid-table-*`), và ngoài khối không tệp
  nào dùng `--list-row` hay `--focus-ring-width`. Phép đo đọc mã thay cho một lượt design-pass: điều cần chứng là «không phần tử nào khớp», một
  phép quét toàn bộ `src/` chứng được, ảnh chụp thì không chứng được phần tử vắng.

AC-9 chạy sàn thiết kế của kho (`config:executors.design.floor`) vì `src/app/globals.css` thuộc `design.surface_globs`.
Chiều hai của sàn: chính lệnh ấy trên bản sao HEAD có commit thêm hex thô phải đỏ và gọi tên tệp, dòng. Bản sao tạm
không có trong sổ plugin theo đường dẫn, nên kit được truyền qua `CLAUDE_PLUGIN_ROOT` — đúng lối lệnh để ngỏ.

Hai lựa chọn phạm vi — bỏ design-pass và bỏ eval ui-check cho khối độ dài — là câu của chủ kho ở Gate 1 (sổ
`d-20261211T090540Z-10`, `-11`); máy khuyên giữ bỏ.

Số đo lấy trên HEAD `b36c73d7` trước khi viết hợp đồng: cổng 28/47, độ tất định 79/115 (69%), 115 quyết định cùng trạng
thái ở `1c411a0d` và HEAD, audit `70 of 71` hai bên, mọi ca hai chiều giữ.

## Không làm

- Hai cảnh báo CodeQL trong bản copy công cụ: không sửa (bản copy phải bằng cây của plugin, AC-3) và không đóng; đưa
  thành mục cho người ở Cổng Bằng chứng.
- Hai chữ còn thiếu của `design/book-words.json`, hai câu chờ chủ kho mới (`primary-action`, `action-not-allowed`),
  đưa `--list-row` vào bảng của kho: việc riêng.

## Đặc tả UX

Bỏ — lần nâng không dựng hay đổi màn nào (dòng sổ `descope`).
