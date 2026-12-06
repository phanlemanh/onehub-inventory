---
type: decision
title: Thành viên thuộc module identity
links: [architecture/modules.yaml, ontology/entities/Member.yaml, src/modules/identity/members.ts]
sources:
  [
    "user, 2026-12-04 (Cổng Phạm vi wiki-index-member-owner: «duyệt»)",
    _acceptance/wiki-index-member-owner/contract.md,
    wiki/decisions/0022-moi-nguoi-gan-vai.md,
  ]
---

# 0062 Thành viên thuộc module identity

## Status

Accepted, 2026-12-04, ở vòng `wiki-index-member-owner`. Chủ kho duyệt Cổng Phạm vi và kế hoạch, nguyên văn «duyệt».

## Context

`make check` báo thực thể `Member` (Thành viên) chưa có module sở hữu: `architecture/modules.yaml` không liệt nó trong
`owns` của module nào. Đầu tệp ấy đòi ghi mọi lần đổi vào một trang quyết định.

## Decision

Module `identity` sở hữu `Member`, cạnh `Company`. Ba căn cứ:

- Mô tả của `identity` trong `architecture/modules.yaml` đã gọi tên thành viên: «Accounts, sessions, companies, members
  and roles».
- Mã máy chủ của thành viên nằm ở `src/modules/identity/members.ts`, và chỉ tệp ấy đọc, ghi bảng `company_members`
  qua bốn hàm hẹp của vai danh tính.
- Quyết định [0022](0022-moi-nguoi-gan-vai.md) đặt việc mời người và gán vai vào identity, kể cả ngoại lệ danh tính của
  SP-1 cho các hàm ấy.

## Consequences

- Module khác cần thành viên thì đi qua cửa công khai của `identity`, không đọc bảng `company_members`.
- Module `imports` còn đọc thẳng bảng ấy ở `src/modules/imports/store.ts`. Việc này có từ trước, nằm ngoài phạm vi vòng
  này và cần một vòng riêng.
