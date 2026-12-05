---
type: decision
title: Hồ sơ căn gọi mô-đun liên hệ để vẽ phần Chủ nhà
links:
  [
    architecture/modules.yaml,
    src/modules/contacts/ui/owner-part.tsx,
    src/modules/listings/ui/record-parts/owner.tsx,
    ontology/entities/ListingOwner.yaml,
  ]
sources:
  [
    "user, 2026-12-05 (Cổng Phạm vi so-chu-nha: «/acceptance-gate:approve so-chu-nha duyệt»)",
    "user, 2026-12-05 (Gate 1.5 so-chu-nha: «Duyệt kế hoạch»)",
    _acceptance/so-chu-nha/design.md,
    _acceptance/so-chu-nha/decisions.jsonl,
  ]
---

# 0063 Hồ sơ căn gọi mô-đun liên hệ để vẽ phần Chủ nhà

## Status

Accepted, 2026-12-05, ở vòng `so-chu-nha` (hàng 13). Chủ kho duyệt Cổng Phạm vi và kế hoạch.

## Context

Hàng 13 điền khe phần 9 «Chủ nhà» của khuôn hồ sơ căn ([0061](0061-khuon-ho-so-can.md)). Khe nằm trong mô-đun
`listings`, còn chủ nhà (`ListingOwner`), liên hệ (`Contact`) và dấu mở số (`OwnerPhoneReveal`) thuộc mô-đun `contacts`.
Số chủ nhà là dữ liệu cá nhân, ghi vào liên hệ chứ không vào căn.

## Decision

- `listings` phụ thuộc `contacts`: khe «Chủ nhà» gọi cửa `ui` của `contacts` với mã lần chào, không đọc bảng hay kiểu
  dữ liệu của liên hệ. `contacts` không phụ thuộc `listings`, nên không có vòng.
- `contacts` phụ thuộc `identity`: bốn lệnh `/api/v1` của chủ nhà đi qua cửa thao tác chung và `withCompany`.
- Luật «căn mình giữ» ở cơ sở dữ liệu gọi một hàm đọc của bảng lần chào (`app.listing_kept_by_me`), không chép phép so
  sang bảng của mô-đun khác.

## Consequences

- Mô-đun khác cần chủ nhà thì đi qua cửa công khai của `contacts`.
- Hàng 13a (màn Liên hệ, sửa tên và số) dùng lại cửa này, không mở thêm cạnh mới.
- Trang khách không có đường tới `contacts` (SP-4); bài `tests/so-chu-nha-ra-ngoai.test.ts` giữ điều ấy.
