---
type: entity
title: PendingSubdivision (Dự án chờ khớp)
links:
  [
    ontology/entities/PendingSubdivision.yaml,
    ontology/entities/Subdivision.yaml,
    ontology/entities/PendingUnit.yaml,
    wiki/decisions/0091-du-an-cho-khop.md,
  ]
sources:
  [
    "_acceptance/khai-niem-dat-duong-dia-chi/contract.md",
    "_acceptance/khai-niem-dat-duong-dia-chi/design.md",
    "_acceptance/du-an-cho-khop/contract.md",
  ]
summary: dự án sàn gõ mà danh mục chung chưa có, chờ khớp
---

# PendingSubdivision (Dự án chờ khớp)

## Definition

Một dự án sàn gõ mà danh mục dùng chung chưa có, giữ nguyên chữ sàn gõ (`name`). Khi danh mục có dự án ấy, dòng này khớp
vào dự án của danh mục (`subdivisionKey`, trỏ `Subdivision`). Là dữ liệu của sàn nên mang `companyId` bắt buộc; danh mục
không bao giờ đổi theo. Riêng của ta, RESO không có. Tên là `PendingSubdivision`, không phải `PendingComplex`: ở kho này
`Subdivision` là dự án, `Complex` là phân khu.

## Rules

Luật `pending-subdivision-one-spelling`:

- một sàn có một dự án chờ khớp cho mỗi cách viết đã chuẩn hoá (bỏ dấu, gộp khoảng trắng, chữ thường);
- khớp một lần thì mọi căn chờ của dự án chờ ấy mang dự án của danh mục;
- chữ sàn gõ ở lại trên chính dòng đã khớp, làm tên gọi riêng của sàn cho dự án ấy, nên `CompanyCatalogAlias` không đổi.

Dự án chờ sống qua căn chờ: người có quyền gán dự án chọn một tên mới thì dự án được tạo cùng lúc, không còn căn nào mang thì
nó thôi hiện ở gợi ý. Tên đã có trong danh mục thì dùng dự án của danh mục, không tạo. Căn mang dự án chờ không phép khớp nào
đụng tới. Lần khớp một dự án chờ với danh mục (`matched_to`) là hàng DT-11; tới lúc ấy `subdivisionKey` còn trống
([0091](../decisions/0091-du-an-cho-khop.md)).

## Where in the code

Mô hình ở `ontology/entities/PendingSubdivision.yaml`, module chủ `company-config` (`architecture/modules.yaml`), cạnh
`PendingUnit`. Bảng và luật theo dòng: `db/migrations/061_du_an_cho_khop.sql`; `063_du_an_cho_hoi_quyen_mot_lan.sql` cho hai luật
quyền hỏi một lần mỗi câu và thu quyền thêm về ba cột. Luật tên và cửa tìm:
`src/modules/company-config/project-names.ts` và `projects.ts`.

## History

Thêm ở hàng DT-4 (khai-niem-dat-duong-dia-chi), 18/12/2026: chỉ khai khái niệm, nhãn và kiểu; bảng, cửa ghi và màn đến
ở DT-5.

Hàng DT-5 (du-an-cho-khop), 20/12/2026: có bảng, cửa tìm và cửa ghi; căn chờ trỏ tới dự án chờ.
