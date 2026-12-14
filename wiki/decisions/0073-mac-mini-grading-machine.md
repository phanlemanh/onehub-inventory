---
type: decision
title: Mac mini M6 là máy chấm thứ ba của đợt Mac Studio
links: [docs/van-hanh/mac-mini.md, wiki/decisions/0067-hai-may-hai-dot.md]
sources:
  [
    "user, 2026-12-08 («Bắt đầu», đưa Mac mini vào dùng thật sau lượt chấm thử)",
    "chẩn đoán S4 của phiên điều phối, 2026-12-08 (ghi chú chung chan-doan-s4.md, ngoài kho)",
    "lượt chấm thử them-can trên mini tại f0831b89, 2026-12-08",
  ]
---

# 0073 Mac mini M6 là máy chấm thứ ba của đợt Mac Studio

## Status

Accepted, 2026-12-08. Chủ kho cho đưa Mac mini vào dùng thật («Bắt đầu») sau lượt chấm thử xanh. Kit điều phối chưa biết
máy thứ hai trong một đợt; xem Consequences.

Bổ sung 2026-12-14 bởi [quyết định 0081](0081-mac-mini-extension-machine.md): mini là máy mở rộng của Mac Studio; lượt
ghim lại và đường nền đi qua khe máy phụ của kit, lượt chấm S4 có tác tử chạy trên Mac Studio.

## Context

Trong đợt của Mac Studio, nghẽn nằm ở lượt chấm S4 và lượt ghim lại: cả hai giữ khoá nặng của máy, mỗi lúc chỉ một lượt.
Bản chẩn đoán ngày 08/12 đọc sổ khoá của máy và nhật ký của 7 hàng: khoảng 33 giờ khoá nặng, trong đó chỉ khoảng 3,5 giờ
là lượt đạt cần có. Nhóm lớn nhất, 46% số phút chạy lại, là «main dời sau chữ ký → ghim lại cả làn». Hai thay đổi của kit
(ghim lại theo phần đổi, chỉ ghim ngay trước khi gộp) giảm số lượt, nhưng mỗi lượt còn lại vẫn chạy trọn `make check`,
build và e2e.

Chủ kho thêm một Mac mini M6 (16 GB, bật suốt ngày đêm) trong mạng nội bộ, nối với Mac Studio bằng cáp Thunderbolt. Lượt
chấm thử đầu tiên trên mini chưa đạt: `make check` đỏ vì Python hệ thống là 3.9, và bộ nhớ chịu áp lực mức 2 khi `make e2e`
khởi động. Sau khi cài Python 3.15, đặt Docker 4 GB và chuyển worktree ra khỏi Spotlight, lượt chấm thử thứ hai xanh.

## Decision

- Mac mini là máy chấm của đợt Mac Studio: nó nhận lượt chấm S4 và lượt ghim lại, để Mac Studio rảnh cho dãy đang viết
  mã. Nó không mở đợt riêng.
- Máy điều khiển mini bằng phiên Claude qua SSH, từ kết nối tên `Mini M6` của app trên Mac Studio. Lệnh tay đi qua host
  `ssh mini`, chạy trên cáp Thunderbolt.
- Mini không có `gh` và không giữ khoá GitHub nào. Mac Studio đẩy commit sang mini
  (`git push mini:dev/onehub-inventory <sha>:refs/heads/<name>`), mini chấm và commit tại chỗ, Mac Studio lấy kết quả về
  qua Thunderbolt (`git fetch`) rồi đẩy lên GitHub.
- Eval `ui-check` vẫn chạy trên Mac Studio, vì phiên SSH không có ô trình duyệt.
- Playwright giữ mặc định 6 worker trên mini.
- Cách cài và giữ mini nằm ở [sổ tay Mac mini](../../docs/van-hanh/mac-mini.md).

Số đo, hàng them-can tại `f0831b89`, chấm đủ làn:

| Máy        | Thời gian | Kết quả |
| ---------- | --------: | ------- |
| Mac Studio |  1632,8 s | xanh    |
| Mac mini   |    1458 s | xanh    |

Mini mất 0,89 lần thời gian của Mac Studio. Thử giảm Playwright xuống 3 worker thì hết áp lực bộ nhớ mức 2, nhưng riêng
`make e2e` mất 1429 s so với 1082,6 s khi chạy 6 worker, nên giữ 6.

Các cách đã bỏ (trong bản chẩn đoán): runner GitHub tự đặt (cần Linux có Docker; máy của GitHub chạy song song nhanh
hơn), chia sẻ thư mục đợt qua ổ mạng (khoá và đo tải của kit gắn với máy cục bộ), chuyển cả đợt delivery-loop sang mini
(16 GB không gánh cả hai đợt).

## Consequences

- Kit điều phối cần một khe cho máy phụ trong đợt: biết giao lượt chấm cho mini, giữ khoá của mini tách khỏi khoá của
  Mac Studio, và lấy kết quả về. Đó là một thay đổi riêng ở kho delivery-loop, theo sau quyết định này; cho tới khi nó
  gộp, phiên giám sát giao lượt chấm cho mini bằng tay.
- Một lượt ghim lại không còn chiếm khoá nặng của Mac Studio, nhưng số lượt ghim không giảm; hai thay đổi của kit vẫn là
  đòn bẩy chính.
- Mini có FileVault: khởi động lại thì chủ kho gõ mật khẩu ở màn hình. Người dùng giao diện phải luôn đăng nhập, vì qua SSH
  keychain bị khoá và Docker cần phiên ấy.
- Một lượt chấm cần trình duyệt của app (`ui-check`) vẫn xếp hàng trên Mac Studio.
