---
type: entity
title: ListingEvent (Việc trong lịch sử của căn)
links: [ontology/entities/ListingEvent.yaml, ontology/entities/Listing.yaml]
sources:
  [
    "_acceptance/lich-su-cua-can/contract.md",
    "docs/superpowers/specs/2026-11-29-lich-su-cua-can-design.md",
    "docs/superpowers/plans/2026-11-29-lich-su-cua-can.md",
  ]
---

# ListingEvent (Việc trong lịch sử của căn)

## Definition

Một việc người làm trên một lần chào, ghi cùng giao dịch với thay đổi: tạo lần chào, đổi giá, đổi trạng thái, đổi thông
tin, xác nhận với chủ nhà. Mỗi việc mang vai của người làm lúc ấy và lúc làm, không mang tên hay số điện thoại. Bảng lần
chào vẫn là nguồn giá trị; sổ việc chỉ kể lại lịch sử, không dựng lại giá trị từ việc.

## Rules

- Chỉ thêm: không ai sửa được một việc, kể cả chủ bảng; việc chỉ mất theo lần chào của nó (hoàn tác lần nhập).
- Cách ly theo sàn: sàn khác không đọc, không thêm được; thêm chỉ dưới chính mã người đang làm.
- Một luật quyết định việc nào được ghi, một chỗ ghi; lần sửa bị từ chối, rơi giữa chừng hay không đổi gì thì không ghi.
- Giữ cũ → mới chỉ cho trường trong danh sách cho phép (giá, trạng thái, giá trị chọn sẵn, số, ngày, năm giá trị riêng
  và tám giá trị đất, đường của hàng DT-8 kèm nguồn, mã căn); trường khác, chữ tự do và trường hàng sau thêm vào chỉ ghi
  «đã đổi».
- Ngoại lệ duy nhất cho chữ tự do (quyết định 0100): việc «Tạo lần chào» của căn nạp từ tệp mang thêm chữ trạng thái như
  tệp ghi, khi chữ ấy khác tên trạng thái căn nhận. Ba loại ô không
  vào: ô luật che thấy có dữ liệu người, ô viết lại tên hay số đã bị che ở bất kỳ ô nào của tệp, và ô lỗi công thức.
- Lần chào có trước sổ không được dựng lại việc cũ; lịch sử của nó nói «Việc trước ngày … chưa được ghi».

## Where in the code

- Bảng và luật chỉ thêm: `db/migrations/030_lich_su_tin_rao.sql`.
- Luật việc: `src/modules/listings/events.ts`; chỗ ghi: `src/modules/listings/record-events.ts`.
- Bài thử: `tests/db/lich-su-cua-can.db.test.ts`.

## History

- 2026-11-29 — hàng 3c `lich-su-cua-can` thêm khái niệm, bảng và luật ghi (quyết định 0057).
- 2026-12-22 — hàng NT-S `nap-tep-trang-thai-da-giao-dich` cho việc tạo giữ chữ trạng thái gốc của tệp (quyết định 0100).
