---
type: entity
title: PendingSubdivision (Dự án chờ khớp)
links:
  [
    ontology/entities/PendingSubdivision.yaml,
    ontology/entities/Subdivision.yaml,
    ontology/entities/PendingUnit.yaml,
  ]
sources:
  [
    "_acceptance/khai-niem-dat-duong-dia-chi/contract.md",
    "_acceptance/khai-niem-dat-duong-dia-chi/design.md",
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

Mọi thao tác (thêm, xem, sửa, gỡ) và quan hệ `matched_to` khai `later` trỏ hàng DT-5. Liên kết căn chờ với dự án chờ là
cột trên bảng của sàn, nên DT-5 thêm nó cùng bảng và luật theo dòng.

## Where in the code

Mô hình ở `ontology/entities/PendingSubdivision.yaml`, module chủ `company-config` (`architecture/modules.yaml`), cạnh
`PendingUnit`. Chưa có bảng hay cửa ghi; kiểu sinh ở `src/generated/ontology.ts`.

## History

Thêm ở hàng DT-4 (khai-niem-dat-duong-dia-chi), 18/12/2026: chỉ khai khái niệm, nhãn và kiểu; bảng, cửa ghi và màn đến
ở DT-5.
