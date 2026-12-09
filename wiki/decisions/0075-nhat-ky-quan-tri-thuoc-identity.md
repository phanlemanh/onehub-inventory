---
type: decision
title: Nhật ký quản trị thuộc mô-đun identity, vẫn cách ly theo sàn
links:
  [
    ontology/entities/AdminEvent.yaml,
    architecture/modules.yaml,
    wiki/decisions/0016-permission-model.md,
    _acceptance/bang-quyen-va-nhat-ky/design.md,
  ]
sources:
  [
    "giám sát đợt macbook, tin I-0912-2 (2026-12-09): duyệt vùng của hàng, AdminEvent vào identity",
    "_acceptance/bang-quyen-va-nhat-ky/decisions.jsonl (d-19)",
  ]
---

# 0075 Nhật ký quản trị thuộc mô-đun identity, vẫn cách ly theo sàn

## Status

Proposed, 2026-12-09. Giám sát đợt duyệt vùng; chủ kho xét cùng thẻ Cổng Phạm vi của hàng `bang-quyen-va-nhat-ky`.

## Context

Quyết định 0016 đặt bảng quyền thành dữ liệu sinh, và hứa chủ sàn kiểm được quyền. Hàng `bang-quyen-va-nhat-ky` thêm
nhật ký quản trị (`AdminEvent`): mời người, đổi vai, đổi cấu hình sàn, mở số. Bốn nguồn ấy nằm ở ba mô-đun (identity,
company-config, contacts). Nhật ký cần một chủ duy nhất, và chủ ấy không được phụ thuộc thêm mô-đun nào.

## Decision

`AdminEvent` thuộc `identity`, cạnh `Member` và vai. Lý do không đặt ở `company-config`: hai trong bốn nguồn (mời, đổi vai)
là việc của identity, và người đọc nhật ký là câu hỏi quyền (ai làm, với vai nào lúc làm), không phải câu hỏi cấu hình.

Dòng nhật ký do cơ sở dữ liệu ghi, trong cùng giao dịch với việc được ghi (trigger trên bảng nguồn), nên không mô-đun nào
gọi sang identity để ghi: không thêm `depends_on`.

Bảng `admin_events` KHÔNG dùng ngoại lệ cách ly của identity. Ngoại lệ ấy chỉ cho các bảng một người thuộc nhiều sàn
(người, phiên). `admin_events` có `company_id`, row level security bắt buộc, và mọi lần đọc đi qua `withCompany` như mọi
bảng của sàn (SP-1).

## Consequences

- `architecture/modules.yaml`: thêm đúng một mục `AdminEvent` vào `owns` của identity.
- Cửa đọc là `GET /api/v1/admin-log` của identity; cửa ghi chỉ là các trigger của migration 032, không vai nào chèn, sửa
  hay xoá trực tiếp (Hỏi-5 của hàng).
- Nguồn mới của nhật ký về sau (ví dụ gỡ người, mã của sàn) thêm trigger trên bảng của nó, không thêm phụ thuộc mô-đun.
