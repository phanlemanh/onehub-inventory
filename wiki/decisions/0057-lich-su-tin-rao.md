---
type: decision
title: Lịch sử của căn là sổ chỉ thêm đặt cạnh giá trị
links:
  [
    wiki/entities/listing-event.md,
    wiki/entities/listing.md,
    ontology/entities/ListingEvent.yaml,
    db/migrations/030_lich_su_tin_rao.sql,
    src/modules/listings/events.ts,
    src/modules/listings/record-events.ts,
    src/modules/listings/events-http.ts,
    wiki/decisions/0100-lich-su-giu-chu-trang-thai-goc.md,
  ]
sources:
  [
    "user, 2026-11-29 (Cổng Phạm vi hàng 3c: «Duyệt — Hỏi-1: lối A (c-timeline-4) · Hỏi-2: thêm nút «Đã xác nhận với chủ nhà» · lật: không»)",
    "user, 2026-11-29 (duyệt kế hoạch: «duyệt — (a) dùng chung quyền sửa căn · (b) nhận · (c) nhận · (d) nhận ở hàng này»)",
    _acceptance/lich-su-cua-can/contract.md,
    _acceptance/lich-su-cua-can/decisions.jsonl,
    docs/superpowers/specs/2026-11-29-lich-su-cua-can-design.md,
  ]
---

# 0057 Lịch sử của căn là sổ chỉ thêm đặt cạnh giá trị

## Status

Accepted, 2026-11-29, ở hàng 3c. Chủ kho duyệt Cổng Phạm vi và kế hoạch tại phiên dãy C; nguyên văn ở `sources`.

## Context

Bảng `listings` chỉ giữ giá trị hiện tại: không ai biết giá đã đổi mấy lần, ai đổi, lúc nào, hay lần cuối xác nhận với
chủ nhà là việc của ai. Quỹ hàng dựng Bảng hàng bằng cách gấp các sự kiện (ADR-0008). Kho này đã có đường ghi thật trên
`listings` (hàng 4, 5, 10, 3g, 3h) và hai hàng sau (12 «Thêm căn», 15 «Ảnh») sẽ ghi thêm vào cùng lần chào.

## Decision

- Lịch sử là một sổ riêng `listing_events`, chỉ thêm, đặt cạnh giá trị. `listings` vẫn là nguồn giá trị; không gấp sự
  kiện để dựng giá trị, không dựng lại việc cũ cho lần chào có trước sổ.
- Một luật quyết định việc nào được ghi (`eventsOf`, thuần) và một chỗ ghi (`recordListingEvents`), trong cùng giao dịch
  với thay đổi. Lần sửa bị từ chối, rơi giữa chừng hay không đổi giá trị nào thì không ghi gì.
- Danh sách cho phép, không danh sách cấm: chỉ trường xếp «giá trị» giữ cũ → mới; chữ tự do và trường hàng sau thêm vào
  chỉ ghi «đã đổi». Không tên, không số điện thoại trong sổ; người làm là mã và vai lúc làm.
- Cơ sở dữ liệu giữ luật chỉ thêm: không ai sửa được một việc, kể cả chủ bảng; việc chỉ mất theo lần chào của nó.
- Xác nhận với chủ nhà đi qua cửa sửa có sẵn, cùng quyền sửa căn (mục a); đổi căn mà tin trỏ tới cũng ghi việc ngay ở
  hàng này (mục d).

## Consequences

- Hàng 12 và 15 dùng chung `eventsOf` và `recordListingEvents`; một loại việc mới (ảnh) cần thêm giá trị vào khái niệm,
  một migration nới ràng buộc loại và một nhãn — không có luật thứ hai.
- Hoàn tác lần nhập xoá cả việc «Tạo lần chào» của những lần chào bị gỡ (mục c).
- Lịch sử của lần chào có trước sổ bắt đầu bằng dòng «Việc trước ngày … chưa được ghi».
- Sổ không sửa được: muốn giữ thêm giá trị cũ → mới cho một trường thì chỉ áp cho việc ghi từ lúc đổi.
- Hàng 19b đọc mức thuế phí theo thời điểm (`feeVersionAt`) chứ không chép số vào sổ việc.
