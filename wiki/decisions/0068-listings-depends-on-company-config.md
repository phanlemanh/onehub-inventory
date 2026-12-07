---
type: decision
title: Mô-đun lần chào dùng lớp riêng của sàn khi thêm căn
links:
  [
    architecture/modules.yaml,
    src/modules/company-config/server.ts,
    src/modules/listings/server.ts,
    _acceptance/them-can/contract.md,
    wiki/decisions/0055-mo-dun-nhap-tep-dua-vao-bon-mo-dun.md,
  ]
sources: [_acceptance/them-can/decisions.jsonl, docs/superpowers/plans/2026-11-29-them-can.md]
---

# 0068 Mô-đun lần chào dùng lớp riêng của sàn khi thêm căn

## Status

Accepted, 2026-11-29, cùng hàng 12 «Thêm căn». Giám sát đợt nhận đề xuất ngày 29/11 (G-2911-124); chủ kho thấy mục này
riêng ở thẻ Cổng Bằng chứng của hàng 12 trước khi ký, vì đổi bản đồ phần mã là đổi thiết kế.

## Context

Hàng 12 cho Đầu chủ thêm một căn bằng mã căn. Danh mục chưa có căn ấy thì tạo căn tay: một căn chờ khớp của sàn
(`PendingUnit`, do `company-config` làm chủ) cùng một lần chào trên căn chờ ấy (`Listing`, `ListingPendingUnit`, do
`listings` làm chủ), ghi trong MỘT giao dịch (AC-4 của hàng 12). Đường tra mã của hộp thêm phải dùng đúng luật tra mã mà
màn nhập tệp dùng (AC-2): luật ấy đã có ở `company-config` (`lookupInCompany`: mã riêng của sàn → mã gốc → bộ đọc → căn
chờ của sàn). Trước hàng 12, `listings` chỉ phụ thuộc `identity` và `catalog`.

## Decision

`listings` phụ thuộc thêm `company-config`, khai ở `architecture/modules.yaml`. `listings` làm chủ việc «thêm căn»: cửa
`GET /api/v1/catalog/units?code=` và `POST /api/v1/listings` do `listings` xử lý; nó gọi `company-config` CHỈ qua
`server.ts` (tra mã trong sàn, tìm hay thêm căn chờ), trong cùng giao dịch `withCompany`, như `imports` đang làm. Không
đụng bảng của phần kia.

Chiều ngược bị cấm: `company-config` không bao giờ gọi `listings` (không vòng). Việc gắn một tin đang trỏ căn chờ sang
căn của Danh mục nằm ở `listings`.

Lối khác đã xét: đặt phần điều phối ở `imports` (đã phụ thuộc cả hai). Không chọn vì thêm căn bằng tay không phải là
nhập tệp.

## Consequences

- Một luật tra mã cho hộp thêm và màn nhập tệp; một chỗ tạo căn chờ.
- `listings` có thêm một phụ thuộc; bộ kiểm ranh giới (`tools/boundaries.py`) giữ chiều ngược luôn bị cấm.
