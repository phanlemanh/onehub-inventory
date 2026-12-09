---
type: decision
title: Khuôn hồ sơ căn — thứ tự cố định và một chỗ riêng cho mỗi hàng
links:
  [
    design/patterns/ho-so-can.md,
    design/behaviors.md,
    design/screens/inventory.yaml,
    src/modules/listings/ui/record-parts/order.ts,
    src/modules/listings/ui/listing-record-full.tsx,
    src/modules/listings/ui/record-slot-action.tsx,
    src/modules/listings/ui/record-more-menu.tsx,
  ]
sources:
  [
    "user, 2026-11-29 (Cổng Phạm vi VP10 lát 2: «duyệt» — Hỏi-1 thứ tự, Hỏi-2 lối X)",
    "user, 2026-11-27 (Cổng Phạm vi VP10 lát 1: «nhận cả mười khuyến nghị» về nút)",
    "user, 2026-11-29 (giám sát G-2911-42: «Chuẩn hoá đi trước»)",
    _acceptance/khung-luoi-va-ngan-chi-tiet-2/contract.md,
    _acceptance/khung-luoi-va-ngan-chi-tiet-2/decisions.jsonl,
  ]
---

# 0061 Khuôn hồ sơ căn — thứ tự cố định và một chỗ riêng cho mỗi hàng

## Status

Accepted, 2026-11-29, ở VP10 lát 2 (`khung-luoi-va-ngan-chi-tiet-2`). Chủ kho duyệt Cổng Phạm vi, nguyên văn
«duyệt», nhận hai khuyến nghị: thứ tự mười phần với «Hình ảnh» sau «Lần chào đang mở» (Hỏi-1) và lối X cho nút đầu phần
trên điện thoại (Hỏi-2). Luật nút dựa trên mười câu chủ kho đã trả lời ở Cổng Phạm vi lát 1 ngày 2026-11-27.

## Context

Sáu hàng — 3c, 19b, 12, 15, 3d, 13 — cùng thêm phần hay nút vào hồ sơ căn, phần lớn chạy song song. Sổ màn của kho kê
theo trang, còn hồ sơ căn là một vùng trong màn Bảng hàng, nên không có khuôn nào giữ thứ tự, chỗ nút hay kiểu nút: mỗi
hàng tự xếp thì hồ sơ thành sáu kiểu, và sáu hàng cùng sửa một tệp khung.

## Decision

- Hồ sơ căn có một tệp họ `design/patterns/ho-so-can.md`: mười phần theo thứ tự cố định, lịch sử luôn cuối; đầu hồ sơ
  giữ đi lại và «…»; đáy hồ sơ đúng một nút.
- Mỗi hàng có một tệp chỗ riêng dưới `src/modules/listings/ui/record-parts/`. Khung đọc các chỗ qua một danh sách
  (`order.ts`) khớp bảng của tệp họ; hàng điền chỗ của mình mà không sửa tệp khung nào. Chỗ rỗng không để lại gì.
- Chỗ nút không trao nút đã vẽ, chỉ trao mô tả việc; khung vẽ nút viền, qua bảng quyền, «Đang lưu…» khi đang làm. Nhờ
  vậy trong ngăn chỉ một nút xanh đặc — nút đáy.
- «…» đầu hồ sơ chỉ hiện khi người xem có việc, tên «Việc với căn <mã>». Mở hồ sơ thì tiêu điểm vào tên căn.
- Trên điện thoại, đầu phần có từ hai nút thì mọi nút xuống một hàng dưới tên phần — luật đếm số nút.

## Consequences

- Sáu hàng sau chờ khuôn này vào nhánh chính rồi mới dựng phần màn trong hồ sơ căn.
- Trang thử `/proto/ho-so-can` (chỉ khi chạy thử) đặt phần đứng thay vào mọi chỗ, để bài trình duyệt đo hồ sơ đầy đủ
  trước khi các hàng làm.
- «…» chung của lưới vẫn đọc «Việc khác — <tên>»; đổi sang chữ của luật «…» là việc của VP12 «máy giữ nút», vì chạm hồ sơ
  đã ký của hàng 2b và 19.
