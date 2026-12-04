---
schema_version: 1
feature: Dọn 14 cảnh báo lint của make check sau khi đồng bộ main mà không sửa script đối chứng của vòng đã qua
slug: clear-lint-warnings
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [config]
status: machine-cleared
approved_by: Phan Le Manh
approved_at: 2026-12-04
design_doc: docs/superpowers/specs/2026-12-04-clear-lint-warnings-design.md
---

# Acceptance Contract: clear-lint-warnings

## Context

Ngày 04/12, sau khi đồng bộ `main` ở `890d1c3f`, `make check` xanh nhưng ESLint in 14 cảnh báo: import, hàm và tham số
không dùng; một `combobox` thiếu `aria-controls` trong bài kiểm; một câu kiểm no-op trong bài e2e sao chép
(`.not.toThrow` thiếu `()`); bốn tên cố ý không dùng; bốn cảnh báo trong script đối chứng của ba vòng đã qua. Mã đã có trên
nhánh `chore/lint-warnings` (PR #173).

Source input: prompt (chủ kho 04/12 «sửa 14 cảnh báo lint»; chọn «Nới lint cho probe» và dán khối cấu hình).

## Criteria

- AC-1: Given nhánh ở HEAD, When ESLint với cấu hình của kho quét cả cây, Then không có lỗi và không có cảnh báo nào.
- AC-2: Given ma trận viết trước trong `evals.yaml` (mã sản phẩm, bài kiểm, công cụ, script đối chứng, tệp khác của hồ sơ),
  When ESLint quét từng đoạn mã ở từng đường, Then luật được báo đúng bằng giá trị ghi trong ma trận: tên không dùng trong
  mã sản phẩm và bài kiểm vẫn bị báo, tên mở đầu `_` và phần còn lại khi tách một khoá thì không, và ba luật chỉ im ở
  `_acceptance/*/rang/**` (vẫn báo ở tệp khác của `_acceptance/` và ở thư mục `rang/` ngoài `_acceptance/`).
- AC-3: Given nhánh ở HEAD, When chạy `make check` và `npm run build`, Then cả hai thoát 0.
- AC-4: Given nhánh ở HEAD, When liệt kê tệp trong `_acceptance/` đổi so với gốc chung với `origin/main` hoặc chưa commit,
  Then không có tệp nào ngoài `_acceptance/clear-lint-warnings/`.
- AC-5 (judgment): Given `tests/e2e/sheet.spec.ts` ở HEAD, When đọc bài «sheet copy», Then bản sao thêm dòng tiêu đề, có
  hay không có cột `#`, đều phải bị bắt với thông điệp «copied text differs from the selected cells», và không câu
  `expect` nào thiếu lời gọi phép so.
- AC-6: Given mỗi phép đo của hồ sơ, When chạy nó trên vật lành rồi trên bản phá, Then vật lành xanh và bản phá đỏ với
  thông điệp ghim trong `evals.yaml`; mọi phép đo in gốc cây nó đo, và gốc ấy là cây đang chấm.
- AC-7: Given nhánh ở HEAD, When chạy sàn thiết kế và bước chấm khuôn của kho trên các tệp giao diện vòng này chạm (gồm
  `src/modules/imports/ui/import-wizard.tsx` thuộc nhóm `luong-nhieu-buoc`), Then không có mã màu thô và không có dòng lệch
  khuôn nào.

## Coverage

Không quét không gian tiêu chí: dòng sổ `descope` «bỏ coverage-scan». Không gian là danh sách 14 cảnh báo, liệt kê trọn
trong design doc.

| Trục | Tiêu chí |
| --- | --- |
| Mười bốn cảnh báo: hết cả | AC-1 |
| Hai quy ước cấu hình: chỉ im điều nó nêu, không quá tay | AC-2 |
| Mã chết bỏ đi không làm gãy kiểu, bài kiểm hay bản dựng | AC-3 |
| Bằng chứng của vòng đã qua không bị chạm | AC-4 |
| Câu kiểm no-op nay kiểm đúng ý | AC-5 |
| Phép đo có biết đỏ không | AC-6 |
| Tệp giao diện bị chạm vẫn theo design system và khuôn | AC-7 |

## Out of scope

- Sửa script đối chứng của bất kỳ vòng nào đã qua.
- Cảnh báo `wiki/index.md` và `Member` (PR #174, vòng riêng).
- Thêm hay bỏ luật lint khác; đổi giao diện người dùng thấy.
- Cho bài e2e chạy được ở máy có `.env.local` đòi đăng nhập.

## Notes

- Known limits (khai trước): (1) bài e2e `sheet.spec.ts` không chạy ở máy này và CI chỉ chạy e2e trên `main`; câu kiểm đã
  sửa chạy lần đầu sau khi gộp. AC-5 chấm bằng đọc mã. (2) Hai quy ước nằm trong `eslint.config.js`, tệp repo-setup quản
  và đã lệch bản mẫu từ trước vòng này.
- Ngoài-3 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): An internal check can wrongly report failure when someone renames a file inside this round's own evidence folder. End users never see it. The worst result is a false alarm for the person running the check. — `_acceptance/clear-lint-warnings/rang/probes-untouched.mjs`
- Ngoài-4 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): The checks that guard where lint rules go quiet do not cover two of the nine combinations. If someone later widened the quiet zone by mistake, those two cases could slip through unnoticed. Nothing is wrong today. — `_acceptance/clear-lint-warnings/rang/scope-matrix.mjs`
