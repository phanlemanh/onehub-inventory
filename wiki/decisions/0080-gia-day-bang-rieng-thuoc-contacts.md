---
type: decision
title: Giá đáy chủ nói có bảng riêng, thuộc contacts, đọc theo quyền xem số chủ nhà
links:
  [
    wiki/entities/owner-floor-price.md,
    wiki/decisions/0079-ghi-cuoc-goi-bang-rieng.md,
    ontology/entities/OwnerFloorPrice.yaml,
    db/migrations/036_gia_day_chu_noi.sql,
  ]
sources:
  [
    "_acceptance/can-cu-tra-gia/contract.md",
    "docs/superpowers/specs/2026-12-12-can-cu-tra-gia-design.md",
    "user, 2026-12-12 (Cổng Phạm vi và Cổng kế hoạch của hàng 14b, «duyệt»)",
  ]
---

# 0080 Giá đáy chủ nói có bảng riêng, thuộc contacts, đọc theo quyền xem số chủ nhà

## Status

Accepted, 2026-12-12. Chủ kho duyệt hợp đồng hàng 14b `can-cu-tra-gia` ở Cổng Phạm vi và kế hoạch thi công ở Cổng kế
hoạch.

## Context

Hàng 14b cho Đầu chủ ghi giá thấp nhất chủ nhà chịu bán, ngay trong lần ghi cuộc gọi của 14a, để lần gọi sau và lúc trả
giá có căn cứ. Giá đáy là thế thương lượng của chủ nhà: lộ ra ngoài sàn hay tới người không giữ căn thì hại chính chủ nhà.
Nó khác giá chào của căn (`Listing.listPrice`), thứ mọi người trong sàn thấy và trang khách được dùng.

## Decision

- Giá đáy là một khái niệm mới, `OwnerFloorPrice` («Giá đáy chủ nói»), có bảng riêng `owner_floor_prices` cách ly theo
  sàn; không phải một cột của căn, không phải một việc của sổ việc, không phải một cột của `owner_calls`.
- Thuộc module `contacts`, cạnh số chủ nhà: cùng lớp «nguồn», cùng người được đọc. `listings` ghi nó cùng lần lưu cuộc
  gọi qua hàm `contacts` mở ra; không thêm phụ thuộc mới giữa hai module.
- Luật hàng của bảng giữ quyền đọc: chính sách hạn chế theo `viewOwnerPhone` (cả sàn, hay chỉ căn mình giữ). Một câu đọc
  quên lọc vẫn không trả giá đáy; cửa đọc trả 403 không kèm số cho người khác.
- Một lần lưu là một giao dịch: thay đổi của căn, dòng cuộc gọi và dòng giá đáy; phần nào bị từ chối thì không bảng nào
  được ghi. «Không nghe máy» không bao giờ mang giá đáy.
- Vai ứng dụng chỉ đọc và thêm; nói giá khác là một dòng mới, lần mới nhất là giá đang dùng.

Lối đã bỏ: một cột `floor_price` trên căn (mất lịch sử, và luật hàng của căn cho mọi người trong sàn đọc); giá đáy trong
ghi chú cuộc gọi (chữ tự do, không so được, không chặn được theo quyền riêng); để giá đáy ở `listings` (mọi đường đọc của
căn thành đường có thể lộ nó).

## Consequences

- Thêm một bảng thuộc lớp «nguồn»: ca cách ly ở `db/tests/cach-ly.sql`, và bài `tests/can-cu-tra-gia-ra-ngoai.test.ts`
  chặn mọi đường ra ngoài (chép, chia sẻ, trang khách) tới được cửa đọc giá đáy.
- Tab «So giá» đọc giá đáy và căn so qua hai cửa riêng; một cửa hỏng không chặn cửa kia hay trạng thái Gọi.
- Xoá giá đáy theo yêu cầu của chủ nhà làm ở tầng quản trị; màn chưa có, khi cần là một hàng riêng.
