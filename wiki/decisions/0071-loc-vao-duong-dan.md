---
type: decision
title: Bộ lọc của Bảng hàng sống trong đường dẫn, đọc bằng lời thường
links:
  [
    src/components/candidate/filter-words.ts,
    src/components/candidate/filter-strip.tsx,
    src/modules/listings/ui/filter-address.ts,
    src/modules/listings/ui/use-filter-address.ts,
    src/modules/listings/ui/use-geo-place.ts,
  ]
sources:
  [
    "user, 2026-11-27 (lối A, phần 3 «Lọc»: «Duyệt cả ba lối A»)",
    "user, 2026-12-07 (Cổng Phạm vi chuan-hoa-he-design-3: «/acceptance-gate:approve chuan-hoa-he-design-3 duyệt»)",
    _acceptance/chuan-hoa-he-design-3/design.md,
    _acceptance/chuan-hoa-he-design-3/decisions.jsonl,
  ]
---

# 0071 Bộ lọc của Bảng hàng sống trong đường dẫn, đọc bằng lời thường

## Status

Accepted, 2026-12-07, ở vòng `chuan-hoa-he-design-3` (hàng VP11-3). Chủ kho duyệt Cổng Phạm vi.

## Context

Trước vòng này chỉ trạng thái (`status=`) và nơi (`place=`) vào đường dẫn; gõ ở ô lọc mất khi tải lại, và ô số chỉ hiện
chữ gõ («<=5»). Chủ kho giao: mọi bộ lọc vào đường dẫn, đọc bằng lời thường có đơn vị, «Xoá tất cả» giữ nơi đang chọn,
và mục trạng thái ở cột thứ hai chỉ đổi cột của nó.

## Decision

- Lời của một bộ lọc có một nguồn, `filter-words.ts`: dải «Đang lọc», chip điện thoại và câu không có kết quả cùng gọi
  nó. Luật số đọc bằng cùng bộ đọc với bộ lọc (`readNumberRule`), nên lời và luật không lệch nhau. Giá so theo tỷ với
  tin bán, theo triệu với tin thuê.
- Đường dẫn có một nguồn, `filter-address.ts`: trạng thái ở `status=`, nơi ở `place=`, cột khác ở
  `filter=<trường>:<giá trị>` với tên trường của từ điển. Bộ đọc so với đúng bộ cột của người xem; bộ lọc không đặt được
  bị bỏ và đếm vào chip «không áp được». Cột kiểu người không bao giờ được ghi.
- Ghi bằng thay địa chỉ tại chỗ, chỉ từ lần lọc đổi đầu tiên, nên địa chỉ ⌘K mở vẫn nguyên tới khi người lọc; đang mở
  góc nhìn đã lưu thì không ghi (OOS-7).
- Mục trạng thái ở cột thứ hai được nhận tại chỗ trong `use-geo-place.ts`, cùng chỗ nhận một nơi được chọn, vì cột
  thứ hai chỉ có một chỗ nhận lượt chọn.

## Consequences

- Đổi tên một trường của từ điển làm đường dẫn cũ không áp được; khi đổi, thêm một dòng vào bảng dịch như
  `OLD_LINK_WORD`.
- Cột người đầu tiên vào Bảng hàng phải mang mã mờ của nó trước khi lọc theo người vào đường dẫn.
- Các màn Lưới khác có dải, dấu và lời; việc ghi vào đường dẫn chỉ nối cho Bảng hàng (OOS-3).
