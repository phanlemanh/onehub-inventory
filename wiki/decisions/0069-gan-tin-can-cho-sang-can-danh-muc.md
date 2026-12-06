---
type: decision
title: Gắn tin của căn chờ sang căn Danh mục bằng quyền người gọi
links:
  [
    db/migrations/025_gan_tin_can_cho_sang_can.sql,
    src/modules/listings/listings-http.ts,
    ontology/entities/ListingPendingUnit.yaml,
    db/tests/cach-ly.sql,
    _acceptance/them-can/contract.md,
  ]
sources: [_acceptance/them-can/decisions.jsonl, docs/superpowers/plans/2026-11-29-them-can.md]
---

# Gắn tin của căn chờ sang căn Danh mục bằng quyền người gọi

## Status

Accepted — 2026-11-29. Giám sát đợt duyệt migration 025 và lối khuyên (G-2911-134). Kế hoạch hàng 12 đã duyệt ở Cổng
1.5 không có migration này: thẻ Cổng Bằng chứng nêu nó thành mục riêng cho chủ kho thấy.

## Context

AC-8 đã ký của hàng 12: một tin đang trỏ căn chờ khớp của sàn gắn được sang căn của Danh mục, «liên kết căn chờ đóng,
căn chờ còn nguyên». Cơ sở dữ liệu của hàng 11 (migration 015) chặn việc ấy ba chỗ:

- trigger `listing_one_unit_link` không cho một lần chào có cả liên kết căn Danh mục và liên kết căn chờ, kể cả khi
  liên kết căn chờ đã đóng;
- trigger `listing_pending_open_sync` đặt lại cột `open` theo trạng thái, nên lần đổi trạng thái sau mở lại liên kết cũ;
- vai ứng dụng không xoá được dòng liên kết căn chờ, và chỉ sửa được cột `open`.

## Decision

Migration 025, chạy bằng quyền người gọi, không thêm hàm đặc quyền:

- cột `listing_pending_units.moved_at`: dòng đã chuyển là dòng đã đóng (ràng buộc), chuyển một lần và không xoá dấu
  (trigger `listing_pending_moved_once`);
- thân hai trigger của 015 thay bằng `create or replace` trong 025: dòng đã chuyển không tính là liên kết đang dùng và
  không bị mở lại; dòng chưa chuyển giữ đúng luật cũ;
- vai ứng dụng được sửa cột `moved_at`; luật theo dòng của 015 (updateListing toàn sàn) vẫn giữ lệnh sửa ấy;
- luật thêm liên kết căn (thay luật của 019): như cũ, hoặc người có updateListing toàn sàn gắn liên kết căn cho một lần
  chào có dòng căn chờ đã chuyển — khoá chính `listing_units` chỉ cho một dòng mỗi lần chào.

Đường của máy chủ nằm ở `moveUnit` của listings (cùng cửa `PATCH /api/v1/listings/<id>` `{field:"unit"}` của hàng 3h):
đánh dấu dòng căn chờ rồi thêm liên kết căn, trong một giao dịch `withCompany`. company-config không gọi ngược.

Lối bị loại: xoá hẳn dòng căn chờ khi chuyển — trái chữ AC-8 đã ký và mất dấu vết. Hàm security definer: không cần,
vì lối quyền người gọi làm được (số đo dưới đây).

## Số đo

- `tests/db/them-can.db.test.ts` khối «gan sang can khac tu can cho», hai ca, trên Postgres của làn P: gắn sang căn
  trống → dòng căn chờ `open=false`, `moved_at` có, một `listing_units` mở, căn chờ không đổi; sàn B → 404, Quản trị
  sàn (không có updateListing) → 403, căn đã có tin mở → 400 nêu số căn, cả hai dòng liên kết không đổi; đổi trạng thái
  không mở lại dòng đã chuyển; dòng chưa chuyển vẫn bị luật cũ chặn; dòng đã chuyển không xoá dấu được.
- Ca cách ly 29 `gan-tu-can-cho-theo-san` của `db/tests/cach-ly.sql`.
- Bảng quyền đã ký (chủ kho 15/11, migration 013, ca cách ly 28): updateListing của Đầu chủ là toàn sàn, nên Đầu chủ
  gắn được cả tin người khác giữ, như «Gắn sang căn khác» của 3h.

## Consequences

- Câu đọc nào nối `listing_pending_units` để tìm căn của lần chào phải lọc `moved_at is null` (đã sửa ở
  `inventory-read.ts`, `create.ts`).
- Ảnh của hàng 15 dời theo căn chờ khi căn chờ được khớp, không khi một tin được gắn sang căn Danh mục. Ai quyết ảnh
  có đi theo lúc ấy không: bài canh `tests/them-can-canh-noi.test.ts` đỏ ngày bảng `unit_photos` vào main.
