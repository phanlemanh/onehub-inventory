---
type: decision
title: Mô-đun gửi dựa vào mô-đun quyền và mô-đun tin căn
links: [architecture/modules.yaml, ontology/actions.yaml, ontology/entities/ShareLink.yaml]
sources:
  [
    "user, 2026-12-08 (Cổng Phạm vi gui-link: «Duyệt»; Gate 1.5: «Duyệt»)",
    _acceptance/gui-link/contract.md,
    _acceptance/gui-link/decisions.jsonl,
    docs/superpowers/plans/2026-12-08-gui-link.md,
  ]
---

# 0072 Mô-đun gửi dựa vào mô-đun quyền và mô-đun tin căn

## Status

Accepted, 2026-12-08, ở vòng `gui-link` (hàng lộ trình 16). Chủ kho duyệt Cổng Phạm vi và kế hoạch thi công.

## Context

Trước hàng 16, mô-đun `sharing` chỉ có dữ liệu mẫu của màn Đã gửi và không dựa vào mô-đun nào. Hàng 16 mở cửa ghi thật:
tạo một link gửi khách từ các căn đã chọn trên Bảng hàng. Cửa ấy phải hỏi quyền của người đang đăng nhập, và phải biết
căn nào được gửi: căn đang bán và Sẵn sàng bán. Hai luật này đã có chủ: cửa quyền ở `identity`, luật Sẵn sàng bán ở
`listings`.

## Decision

`sharing` được phép dựa vào `identity` và `listings` (`architecture/modules.yaml`). Cửa ghi và cửa đọc của link đi qua cửa
quyền của `identity`, và gọi luật Sẵn sàng bán của `listings` qua cửa công khai của mô-đun ấy. Không chép lại luật nào.

## Consequences

- Một luật nằm một chỗ: đổi điều kiện Sẵn sàng bán thì việc gửi đổi theo, không phải sửa hai nơi.
- `sharing` không đọc bảng của `listings`. Cơ sở dữ liệu tự giữ ràng buộc «căn cùng sàn» bằng khoá ngoài.
- `listings` không được dựa ngược vào `sharing`, nên Bảng hàng nhận ngăn gửi qua cửa `ui` của `sharing`, do lớp màn
  `src/app` ghép.
