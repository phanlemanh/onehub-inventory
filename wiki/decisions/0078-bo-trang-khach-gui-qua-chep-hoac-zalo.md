---
type: decision
title: Bỏ trang khách — gửi cho khách chỉ qua chép hoặc Zalo, dựng từ luật ẩn
links:
  [
    PRODUCT-INVARIANTS.md,
    docs/plan/lo-trinh.json,
    docs/plan/pham-vi-mvp-dot-1.md,
    wiki/decisions/0066-viet-lai-sp-3.md,
    wiki/decisions/0072-goi-dua-vao-quyen-va-tin-can.md,
    wiki/entities/share-link.md,
  ]
sources:
  [
    "user, 2026-12-11 (phiên giám sát, rồi phiên thảo luận hướng của hàng 17)",
    "user, 2026-12-10 (Cổng Phạm vi của hàng 17)",
  ]
---

# 0078 Bỏ trang khách — gửi cho khách chỉ qua chép hoặc Zalo

## Status

Accepted, 2026-12-11. Chủ kho chốt hướng ở phiên thảo luận, nguyên văn: «Chốt, nội bộ để chờ».

## Context

Hàng 16 đã giao việc tạo link: Đầu khách chọn căn trên Bảng hàng, tạo link và tự bấm gửi qua bảng chia sẻ của máy (quyết
định [0072](0072-goi-dua-vao-quyen-va-tin-can.md)). Hàng 17 «Trang khách» là trang người nhận mở từ link ấy, không cần
đăng nhập. Hàng này đang ở Cổng Phạm vi với ba bản bấm được, kèm một bản nháp quyết định về cửa đọc công khai cho trang.

Ngay ở Cổng Phạm vi của hàng 17 (2026-12-10), chủ kho đã thấy đường link ít dùng và phức tạp, còn tin nhắn Zalo mới là
đường chính: «Thực tế phần share link này tôi cho rằng sẽ rất ít sử dụng và khá phức tạp nếu như thảo luận. Người dùng có
xu thế xem trực tiếp qua zalo bằng tin nhắn, đây là con đường chính đã tạo.»

Ngày 2026-12-11, ở phiên giám sát, chủ kho đổi hẳn hướng: «Mở phiên độc lập thảo luận về hướng 17 Trang Khách tôi muốn đổi
hoàn toàn hướng chia sẻ link cho đầu khách hoặc nội bộ. Đối với chia sẻ cho khách chỉ có một đường còn lại đó là chia sẻ
thông qua zalo hoặc copy để tránh làm phức tạp hoá hệ thống trong khi hiệu quả có thể không cao.»

Phiên thảo luận trình bản phân tích: bỏ hàng 17, bỏ lượt mở và tắt link của hàng 18, hàng 16 thành «Chép cho khách»,
trong sàn dùng chính Bảng hàng. Chủ kho hỏi tiếp: «Phân tích 2 lựa chọn giữ link nội bộ với bỏ như hướng trên.» Sau khi so
hai lựa chọn, chủ kho chốt: «Chốt, nội bộ để chờ».

## Decision

- Sản phẩm không có trang công khai nào mở được mà không đăng nhập, và không có cửa đọc đặc quyền nào cho trang như thế.
- Gửi căn cho khách chỉ còn hai đường: chép, hoặc Zalo. Chữ và ảnh gửi đi đều dựng từ luật ẩn, chỉ có phần công khai. Người
  vẫn là người bấm gửi (SP-3).
- Người trong sàn dùng chính Bảng hàng. Link nội bộ mở Bảng hàng với các căn đã chọn chưa làm; nó chờ ở mục H14 của lộ
  trình.
- Môi giới sàn khác được coi như khách cho tới khi mục H3 mở: nhận bản chép hoặc tin Zalo, chỉ phần công khai.

## Consequences

- Hàng 17 rời lộ trình. Hàng 18 đã bỏ; nó còn giữ chỗ trong lộ trình tới khi hàng 16a đổi ô «gỡ» trong vòng đời của link chia sẻ
  qua cổng của mình rồi xoá nó. Thêm hàng 16a «Chép cho khách». Hàng ZL-8 không còn gửi link, và nhận việc lưu khách cùng
  màn Đã gửi đọc dữ liệu thật; lượt mở và tắt link bỏ hẳn. Chi tiết ở `docs/plan/lo-trinh.json` và mục «Sửa đổi» của
  `docs/plan/pham-vi-mvp-dot-1.md`.
- Bảng lần gửi và `db/migrations/029_lan_gui.sql` giữ nguyên. Từ hàng 16a, ô link ẩn đi và không link mới nào được tạo.
- Bản nháp quyết định về cửa đọc công khai cho trang khách không được thông qua.
- SP-1 không nhận ngoại lệ nào: mọi truy vấn vẫn đi qua một cửa, dưới vai không sở hữu bảng.
- Lời của SP-4 đang nói «trang khách». Nó nên phủ cả chữ chép ra và tin Zalo, ví dụ «ra ngoài sàn». Chỉ chủ kho sửa
  `PRODUCT-INVARIANTS.md`; quyết định này không đổi tệp ấy. Nghĩa của luật vẫn đứng: thứ ra ngoài dựng từ luật ẩn, không
  phải giấu ở giao diện.
- Link đã gửi từ hàng 16 không mở ra gì. Chấp nhận được vì sản phẩm chưa ra mắt.
- Trang [share-link](../entities/share-link.md) còn nhắc hàng 17 và 18; hàng 16a cập nhật trang ấy khi đổi hành vi.
