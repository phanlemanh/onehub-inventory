---
type: decision
title: Cuộc gọi chủ nhà có bảng riêng, không vào sổ việc của căn
links:
  [
    wiki/entities/owner-call.md,
    wiki/decisions/0057-lich-su-tin-rao.md,
    ontology/entities/OwnerCall.yaml,
    db/migrations/034_cuoc_goi_chu_nha.sql,
  ]
sources:
  [
    "_acceptance/ghi-cuoc-goi/contract.md",
    "docs/superpowers/specs/2026-12-11-ghi-cuoc-goi-design.md",
    "user, 2026-12-12 (Cổng Phạm vi của hàng 14a, «duyệt» nhận khuyến nghị Hỏi-1 đến Hỏi-8)",
  ]
---

# 0079 Cuộc gọi chủ nhà có bảng riêng, không vào sổ việc của căn

## Status

Accepted, 2026-12-12. Chủ kho duyệt hợp đồng hàng 14a `ghi-cuoc-goi` ở Cổng Phạm vi, nhận các khuyến nghị Hỏi-1 (ghi cả
«Không nghe máy»), Hỏi-2 (tên `OwnerCall`), Hỏi-3 (ai đọc ghi chú), Hỏi-5 (500 ký tự) và Hỏi-8 (xoá căn).

## Context

Hàng 14a cho Đầu chủ ghi một cuộc gọi chủ nhà ngay trong hồ sơ căn, kèm ghi chú tự do. Lịch sử của căn đã có sổ việc
`listing_events`: chỉ thêm, không ai sửa hay xoá được, và quyết định [0057](0057-lich-su-tin-rao.md) cấm chữ tự do ở đó
vì chữ tự do có thể mang tên hay số điện thoại. Ghi chú cuộc gọi lại đúng là chữ tự do, có thể nêu thế thương lượng của
chủ nhà.

## Decision

- Cuộc gọi là một khái niệm mới, `OwnerCall` («Cuộc gọi chủ nhà»), có bảng riêng `owner_calls` cách ly theo sàn, không
  phải một loại việc của sổ việc.
- Một lần lưu là một giao dịch: thay đổi của căn, việc trong sổ việc (nếu có) và đúng một dòng cuộc gọi; phần nào bị từ
  chối thì không bảng nào được ghi. «Không nghe máy» chỉ thêm dòng cuộc gọi.
- Vai ứng dụng chỉ đọc và thêm. Bảng không có khoá chỉ-thêm cứng như sổ việc, để yêu cầu xoá dữ liệu cá nhân còn đường làm
  ở tầng quản trị.
- Ghi chú chỉ trả về cho người được xem số chủ nhà của căn; lọc ở câu đọc trên máy chủ.
- Khoá ngoài theo cặp (căn, sàn) xoá dòng theo căn như sổ việc; gỡ một lần nhập giữ lại căn đã có cuộc gọi và nêu tên nó.

Lối đã bỏ: ghi cuộc gọi thành một việc của sổ việc (trái 0057, và ghi chú không bao giờ xoá được); ghi chú trong một cột
của căn (mất lịch sử, lần gọi sau đè lần trước).

## Consequences

- «Lịch sử» của hồ sơ căn đọc hai nguồn, sổ việc và bảng cuộc gọi, rồi xếp chung theo thời gian.
- Có một bảng chứa chữ tự do về người: thêm ca cách ly ở `db/tests/cach-ly.sql`, và mọi đường đọc ghi chú đi qua
  `src/modules/listings/owner-calls.ts`.
- Sửa hay xoá ghi chú từ màn chưa có; khi cần, đó là một hàng riêng.
