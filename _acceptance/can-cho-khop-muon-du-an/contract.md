---
schema_version: 1
feature: Căn chờ khớp đã khớp danh mục mượn tên dự án của danh mục, để cột Dự án của Bảng hàng không trống
slug: can-cho-khop-muon-du-an
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [api]
status: machine-cleared
approved_by: Phan Le Manh
approved_at: 2026-12-10
design_doc: _acceptance/can-cho-khop-muon-du-an/design.md
---

# Acceptance Contract: can-cho-khop-muon-du-an

## Context

Căn chờ khớp hiện ở Bảng hàng bằng mã căn và chữ toà của tệp sàn nhập; cột Dự án của nó trống, kể cả khi căn đã khớp vào
danh mục (`src/modules/listings/inventory-read.ts:174-191` không chép `subdivisionName` dù
`readCatalogUnitsByKey` đã trả nó). Hàng do giám sát đợt studio giao cho dãy C (G-1012-5); vùng:
`src/modules/listings/inventory-read.ts`, `tests/db/can-cho-khop-muon-du-an.db.test.ts`, `_acceptance/can-cho-khop-muon-du-an/**`.

Source input: chủ kho gõ «Có, tách lát mỏng» cho câu «tách một lát mỏng của NT-D (tên dự án từ dòng tên tài liệu vào cột
Dự án, không chờ NT-C) để kịp lần nạp thử 14/12» (G-1012-6). **Hàng này HẸP hơn lời ấy ở hai chỗ:** (1) nó chỉ lấp cột Dự
án cho căn chờ khớp ĐÃ khớp danh mục, nên vẫn tuỳ danh mục có dự án thật của căn ấy (NT-G); (2) lát «tên dự án từ dòng
tên tài liệu / bối cảnh tệp» còn lại phụ thuộc NT-A và NT-F và cần một cột dự án ở `company_pending_units` (migration) —
chủ kho quyết có mở nó làm hàng kế hay không. Việc hàng hẹp này có đi thay lát ấy cho 14/12 hay không là câu Hỏi-2 của
chủ kho (sổ); máy không đo được bao nhiêu căn của lần nạp thử sẽ khớp danh mục.

## Criteria

- AC-1: Given một căn chờ khớp mã `SA5-99.99` nhập qua `/api/v1/imports`, đã khớp bằng bí danh `ma_goc` vào một căn danh
  mục có cả dự án và phân khu, When `readInventory` đọc Bảng hàng của sàn, Then căn ấy mang `subdivisionName` và
  `complexName` khác rỗng, bằng đúng tên dự án và tên phân khu của căn danh mục ấy.
- AC-2: Given cùng căn chờ ấy trước khi khớp, When `readInventory` đọc, Then căn ấy có mặt với `unitNumber` `SA5-99.99`
  nhưng không có `subdivisionName` và `complexName`.
- AC-3 (theo Hỏi-1, dựng theo khuyến nghị (a)): Given căn chờ đã khớp như AC-1 với chữ toà tệp khác tên toà danh mục,
  When `readInventory` đọc, Then `unitNumber` vẫn là `SA5-99.99` và `buildingName` là chữ toà của tệp; Given căn chờ nhập
  qua `/api/v1/imports` với ô toà để trống rồi khớp, Then `buildingName` là tên toà của căn danh mục.

## Coverage

Bỏ quét bằng morphological-scan (sổ `descope` «bỏ coverage-scan»). Kê tay:

| Trục | Giá trị | AC |
|---|---|---|
| Trạng thái căn chờ | chờ · đã khớp | AC-2 · AC-1 |
| Thứ mượn từ danh mục | dự án · phân khu | AC-1 |
| Thứ giữ của sàn | mã căn · chữ toà · toà để trống | AC-3 |
| Thứ tự trong lưới | — | ngoài phạm vi (sổ) |

## Out of scope

- Tên dự án từ dòng tên tài liệu hay bối cảnh tệp, và cột dự án ở `company_pending_units` (NT-A, NT-F, migration).
- Căn chờ khớp chưa khớp danh mục (cột Dự án vẫn trống tới khi danh mục có dự án thật, NT-G).
- Màn Bảng hàng, cây Dự án, `read-file.ts`, `targets.ts`, ontology.
- Thứ tự của căn chờ đã khớp trong lưới (luật sắp theo dự án có sẵn của hàng 10; không đo ở đây).

## Notes

- Ca nào cũng đọc qua đúng `readInventory` mà trang Bảng hàng gọi, trên Postgres của làn, dưới vai API qua `withCompany`.
- Ngoài-1 (máy định tuyến 2026-12-10, đề xuất S4 known-limits): Bài kiểm tra hiện chưa phân biệt được việc căn chờ khớp lấy tên dự án từ đúng căn đã khớp hay từ một căn khác cùng dự án. Với dữ liệu mẫu hiện tại, người dùng vẫn thấy tên dự án và phân khu đúng trong Bảng hàng. — `tests/db/can-cho-khop-muon-du-an.db.test.ts`
