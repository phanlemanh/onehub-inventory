---
type: decision
title: Mô-đun bàn làm việc dựa vào mô-đun hàng và mô-đun liên hệ
links:
  [
    architecture/modules.yaml,
    src/modules/listings/today-read.ts,
    src/modules/workspace/ui/today-copy.ts,
  ]
sources:
  [
    "user, 2026-12-09 (Cổng Phạm vi hom-nay: «duyệt»; Gate 1.5: «Duyệt kế hoạch»)",
    _acceptance/hom-nay/contract.md,
    _acceptance/hom-nay/decisions.jsonl,
    docs/superpowers/plans/2026-12-09-hom-nay.md,
  ]
---

# 0074 Mô-đun bàn làm việc dựa vào mô-đun hàng và mô-đun liên hệ

## Status

Accepted, 2026-12-09, ở vòng `hom-nay` (hàng lộ trình 14). Chủ kho duyệt Cổng Phạm vi (Hỏi-5) và kế hoạch thi công.

## Context

Trước hàng 14, mô-đun `workspace` chỉ giữ chữ của màn Hôm nay và không dựa vào mô-đun nào. Hàng 14 dựng màn thật: danh
sách «Gọi chỉnh giá» của người đầu chủ đang đăng nhập, dòng kết quả «Hàng tươi», và nút gọi chủ nhà ngay trên dòng. Luật
nào căn nên gọi đã có chủ ở `listings` (`todayQueue`, cửa đọc `myToday`); số chủ nhà và vết mở số ở `contacts`; cửa quyền ở
`identity`; chữ hiển thị ở `company-config`.

## Decision

`workspace` được phép dựa vào `identity`, `company-config`, `listings` và `contacts` (`architecture/modules.yaml`). Màn
Hôm nay đọc danh sách qua cửa công khai của `listings`, mở số qua cửa của `contacts`, và không chép lại luật nào.

## Consequences

- Luật «căn nên gọi» nằm một chỗ ở `listings`: đổi ngưỡng ngày giữ giá thì màn Hôm nay đổi theo.
- `workspace` không đọc bảng của `listings` hay `contacts`; mọi lần đọc đi qua `withCompany` dưới cửa quyền của `identity`.
- `listings` và `contacts` không được dựa ngược vào `workspace`; ngăn kết quả cuộc gọi vẫn là của `listings`, màn Hôm nay
  ghép nó qua cửa `ui`.
