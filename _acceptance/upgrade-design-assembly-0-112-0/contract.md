---
schema_version: 1
feature: Nâng tem công cụ design-assembly từ 0.109.0 lên 0.112.0 bằng lệnh upgrade — một tệp công cụ đổi (bring-in thôi hỏi lại giá trị chủ kho đã giữ), thêm phép soát icon-set-pin giữ bản lucide-react; không quyết định nào đổi trạng thái
slug: upgrade-design-assembly-0-112-0
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, docs]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-02
design_doc: docs/superpowers/specs/2026-12-02-upgrade-design-assembly-0-112-0-design.md
---

# Acceptance Contract: upgrade-design-assembly-0-112-0

## Context

PR #162, nhánh `claude/da-inv-upgrade-tool`, cắt từ `main` ở `47a61c12`. Hai commit là kết quả lệnh `upgrade`. Commit `fc6edda3`
của plugin design-assembly 0.112.0: tem lên 0.112.0, `design/theme.json` thêm phép soát `icon-set-pin`, một dòng nhật
ký wiki; ở bản ấy cây công cụ không đổi. Bản cài trên máy lên 0.112.0 trong lúc vòng còn ở Cổng Phạm vi, nên commit thứ hai
nâng tiếp lên 0.112.0: `tools/design-assembly/waiting.mjs` thêm loại mục câu hỏi «hold» (kho giữ một giá trị thì
bring-in không hỏi lại), tem lên 0.112.0, cây công cụ `6baeb3b8`.

Source input: việc do phiên điều phối giao ngày 2026-12-02 («đưa Inventory tới chỗ nhận trọn design-assembly», phần 1);
design doc ở `design_doc`.

## Criteria

- AC-1: Given nhánh ở HEAD, When chạy `make check`, Then lệnh thoát 0, đầu ra có dòng
  `design-assembly: 27 decisions held by 45 checks, each seen failing on a changed copy` và dòng
  `Tests  2996 passed | 2 skipped (2998)`.
- AC-2: Given một bản sao của HEAD, When chạy cổng design-assembly và lệnh tính độ tất định, Then cổng in dòng 27/45 và
  lệnh tính in `determinism rate: 65/84 (77%)`; trên bản sao mà `design/theme.json` mất mục `icon-set-pin`, phép đo đỏ
  với `gate: the gate did not say: design-assembly: 27 decisions held by 45 checks`.
- AC-3: Given `tools/design-assembly/`, `design/tool-stamp.json`, `mk/design-assembly.mk` ở HEAD và plugin đã cài, When
  tính mã git từ tên và nội dung tệp, Then thư mục công cụ có 64 tệp, mã cây `6baeb3b8182f53ae6f558f0d6803cd6e69f46a43`;
  tem ghi `0.112.0` và cùng mã; bước cổng bằng mẫu của plugin; plugin đã cài ghi `0.112.0`, sổ phát hành của nó ghi mã
  cây ấy cho 0.112.0 và thư mục mẫu công cụ có mã ấy. Phép đo đỏ khi tem ghi `0.109.0`, khi một tệp công cụ đổi, khi
  không đọc được thư mục plugin.
- AC-4: Given HEAD, When đọc `design/theme.json`, `design/sources/lucide-react.json` và `package-lock.json`, Then
  `design/theme.json` có đúng một mục `icon-set-pin`, dòng nguồn và lockfile cùng ghim `lucide-react` `1.70.0`. Trên bản
  sao mà lockfile ghim `1.69.0`, chính cổng đỏ với
  `ledger-shapes: design/sources/lucide-react.json pins lucide-react at 1.70.0, and package-lock.json pins 1.69.0`; phép
  đo đỏ khi mục phép soát vắng và khi lockfile lệch.
- AC-5: Given hai bản sao — `47a61c12` (tem 0.109.0) và HEAD (tem 0.112.0), When lệnh tính độ tất định in trạng thái từng
  quyết định, Then cả 84 quyết định có cùng trạng thái ở hai bên và không quyết định nào mới; trên bản sao HEAD mà
  `design/theme.json` mất các phép soát của `raw-table`, phép đo đỏ với `states: raw-table is held at BASE and`.
- AC-6: Given nhánh, When kê tệp đổi từ chỗ nhánh rời `origin/main` tới HEAD, Then mọi tệp thuộc ma trận (các tệp upgrade ghi, dòng nhật
  ký wiki, thư mục hồ sơ, design doc, plan), các tệp upgrade ghi có mặt, của công cụ chỉ
  `tools/design-assembly/waiting.mjs` đổi và `mk/design-assembly.mk` không đổi; nhánh đã gộp một `main` đi trước vẫn xanh; phép đo đỏ khi nhánh đổi một tệp ngoài
  ma trận, gọi tên tệp ấy.
- AC-7: Given hai bản sao — `47a61c12` và HEAD, When chạy lệnh kiểm tra (audit) của plugin đã cài, Then cả hai in
  `coverage: 53 of 71 core decisions answered (19 held and re-run here, 27 claimed and not re-run, 7 recorded)`; trên
  bản sao HEAD mà sổ quyết định mất dòng `error-copy`, phép đo đỏ với `audit: HEAD says coverage: 52 of 71`.

## Coverage

Hai trục viết tay: tệp lệnh `upgrade` ghi × bên đọc của từng tệp. Không quét hình thái: dòng sổ `descope` «bỏ
coverage-scan» (câu hỏi cho chủ kho ở Cổng Phạm vi).

| Tệp hoặc bên đọc | Tiêu chí |
| --- | --- |
| `design/tool-stamp.json` | AC-3, AC-6 |
| `design/theme.json` (mục `icon-set-pin`) | AC-4, AC-2, AC-5 |
| `tools/design-assembly/` (chỉ `waiting.mjs` đổi) | AC-3, AC-6 |
| `mk/design-assembly.mk` (không đổi) | AC-3, AC-6 |
| Cổng design-assembly và lệnh tính độ tất định | AC-1, AC-2, AC-5 |
| Lệnh kiểm tra (audit) của plugin đọc sổ quyết định | AC-7 |
| Lần nâng `lucide-react` sau này (PR phụ thuộc đổi lockfile mà không đổi dòng nguồn) | AC-4: chính cổng đỏ, gọi tên bản lệch |
| `package-lock.json`, `design/sources/lucide-react.json` (bên đọc của phép soát mới) | AC-4 |
| `wiki/log/2026-12-02-04-n-ng-tem-design-assembly-0-109-0-0-112-0.md` | AC-6 |
| Job `quick` của CI | Ngoài phép đo trên máy: CI chứng trên đúng HEAD đã chấm |

## Out of scope

- Hai sổ `design/column-types.json` và `design/states.json` ở vòng này: không lệnh nào của plugin ghi được cho kho đã
  adopt; ghi làm chỗ hụt của công cụ, không viết tay. Giữ hay đưa hai luật vào sổ của plugin là việc ngoài vòng.
- Bỏ dòng `icons` của sổ quyết định để cổng giữ việc mã dùng biểu tượng nào.
- Khai plugin cho cả đội (`.claude/settings.json`): PR #163, hồ sơ riêng.
- Năm câu chờ chủ kho mà status kê (giấy phép logo, bốn câu vai màu): không trả lời ở vòng này.
- Sửa kho design-assembly hay hành vi các lệnh của nó.

## Notes

- Số đọc từ cây sau khi nâng lên 0.112.0. Gộp `main` vào nhánh thì số bài có thể đổi: một dòng sổ `fix`, tiêu chí giữ nguyên nghĩa.
- Plugin đã cài đọc ở `~/.claude/plugins/cache/design-assembly/design-assembly/0.112.0`; biến `DA_PLUGIN` trỏ chỗ khác
  khi chấm trên máy khác.
- Mọi phép đo ở `rang/` suy gốc kho từ vị trí tệp đo, chạy trên bản sao chung đối tượng, in mã HEAD đã đo.
- Lượt chấm chạy ở bản chép ngoài kho `~/dev/onehub-inventory-cham-da` (phiên ngoài đợt).
- Known limits — chọn ở Cổng Bằng chứng 2026-12-02:
  - Ngoài-1: Anh gõ duyệt Cổng Phạm vi cho tên cũ 0-111-0; chữ ký Cổng Bằng chứng này cho đúng tên 0-112-0 là lời xác nhận phạm vi 0.112.0.
  - Ngoài-2: Đoạn Context của hợp đồng ghi commit fc6edda3 là bước 0.112.0; thật ra nó là bước 0.109.0 lên 0.111.0.
  - Ngoài-3: Bản thiết kế có một câu nói công cụ không đổi giữa 0.109.0 và 0.112.0; thật ra 0.112.0 đổi một tệp (waiting.mjs).
  - Ngoài-4: Thẻ Cổng Phạm vi đánh số Hỏi-1, Hỏi-2 ngược nhau giữa các khối.
  - Ngoài-5: Sổ quyết định ghi lời chờ người cho quyết định khuôn đo cũ; quyết định thay nó không có dòng chờ người riêng.
  - Ngoài-7: Bản thiết kế (bản tiếng Anh của lỗi Ngoài-3) nói công cụ không đổi.
  - Ngoài-8: Context của hợp đồng (bản tiếng Anh của lỗi Ngoài-2) ghi sai bản cho commit fc6edda3.
  - Ngoài-10: Ca đỏ của phép đo cổng chỉ khớp câu báo lỗi chung «did not say» thay vì gọi tên phép soát bị mất.
