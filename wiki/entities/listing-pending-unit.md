---
type: entity
title: ListingPendingUnit (Hàng căn chờ)
links:
  [
    ontology/entities/ListingPendingUnit.yaml,
    ontology/entities/ListingUnit.yaml,
    ontology/entities/PendingUnit.yaml,
  ]
sources: ["_acceptance/nhap-excel/contract.md"]
---

# ListingPendingUnit (Hàng căn chờ)

## Definition

Liên kết một lần chào với căn chờ khớp của sàn, khi danh mục chung chưa có căn ấy. Mỗi lần chào có đúng một liên kết
căn: với căn danh mục (`ListingUnit`) hoặc với căn chờ khớp (liên kết này).

## Rules

- Đúng một liên kết căn mỗi lần chào, cùng sàn; mỗi căn chờ khớp một lần chào mở trong một sàn.
- Danh mục chung không đổi khi lần nhập tạo căn chờ khớp.
- Một lần chào trên căn chờ khớp gắn được sang một căn của Danh mục (hàng 12): liên kết căn chờ đóng và đánh dấu đã
  chuyển (`movedAt`), căn chờ còn nguyên; liên kết đã chuyển không tính là liên kết đang dùng và không chuyển lại.

## Where in the code

Bảng `listing_pending_units` ở migration 015; tạo qua `createListings` ở `src/modules/listings/create.ts` (hàng 11).
Bảng hàng đọc nó trong `src/modules/listings/inventory-read.ts`: lần chào trên căn chờ khớp hiện mã gốc của sàn ở cột
Căn và chữ toà của tệp ở cột Toà; thuộc tính căn để trống.

## History

- 2026-11-29 — Hàng 12 «Thêm căn»: cột `moved_at` và đường gắn tin sang căn Danh mục, migration 025, quyết định
  [0069](../decisions/0069-gan-tin-can-cho-sang-can-danh-muc.md).
- 2026-11-17 — Thêm ở hàng 11 «Nhập Excel» để căn chưa có trong danh mục lên được Bảng hàng.
