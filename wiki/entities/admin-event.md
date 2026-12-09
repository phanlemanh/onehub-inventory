---
type: entity
title: AdminEvent (Sự kiện quản trị)
links: [ontology/entities/AdminEvent.yaml, wiki/decisions/0075-nhat-ky-quan-tri-thuoc-identity.md]
sources: ["_acceptance/bang-quyen-va-nhat-ky/design.md"]
summary: một dòng nhật ký quản trị của sàn — ai mời, đổi vai, đổi cấu hình, mở số; chỉ thêm, không giữ số hay tên
---

# AdminEvent (Sự kiện quản trị)

## Definition

Mỗi dòng là một việc quản trị của sàn: mời người, đổi vai của một người, đổi cấu hình sàn (thuế phí, nhãn riêng, trường,
tên gọi, khuôn nạp) hay mở số (từ hồ sơ căn hoặc màn Liên hệ). Dòng ghi ai làm, vai lúc làm, lúc nào, và mã của thứ bị
đổi — không giữ số điện thoại, tên hay chữ người gõ. Riêng của ta; RESO không có khái niệm này.

## Rules

- Cơ sở dữ liệu ghi dòng trong cùng giao dịch với việc; việc hỏng thì không có dòng.
- Không vai nào chèn, sửa hay xoá dòng trực tiếp (Hỏi-5 của hàng `bang-quyen-va-nhat-ky`).
- `item` là mã, tối đa 80 ký tự; không cột nào giữ số hay tên.
- Cách ly theo sàn như mọi bảng của sàn (SP-1); không dùng ngoại lệ của identity (quyết định 0075).

## Where in the code

Dự kiến: bảng `admin_events` và các trigger ở `db/migrations/032_nhat_ky_quan_tri.sql`; cửa đọc
`GET /api/v1/admin-log` ở `src/modules/identity/`. Chưa dựng (hàng `bang-quyen-va-nhat-ky`, sau Cổng Phạm vi).

## History

- 2026-12-09: khai ở S1 của hàng `bang-quyen-va-nhat-ky`.
