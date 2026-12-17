---
slug: go-thanh-vien
at: 2026-12-17T11:05:00Z
route: _acceptance/go-thanh-vien/proto/index.html (trang tĩnh mở thẳng trong trình duyệt, dữ liệu giả, không máy chủ)
material: static-mock
context: standalone
context_scenes: []
reaction: nac-1 (gui-kem-the-gate-1-5)
options: evidence/design-pass/nut-tren-dong-360.png (ba lối nút trên dòng; chủ kho chọn B)
divergence: opened
ds_skill: inventory-ui
states: [ready, menu, dialog, held, error, done, lead]
breakpoints: [mobile-360, desktop-1440]
themes: [light]
patched: 3
deferred: 1
---

# design-pass — go-thanh-vien

Bản bấm thử của Gate 1.5, theo lời giám sát G (G-1712-38): đặt ngoài `src/`, nên là trang tĩnh vẽ lại màn Thành viên
theo ảnh hàng 18a, không dùng component thật của kho. Ảnh chụp bằng Chromium của kho trên trang tĩnh, không cần lượt máy.

## Ma trận capture

| state  | breakpoint   | theme | file                                  |
| ------ | ------------ | ----- | ------------------------------------- |
| ready  | desktop-1440 | light | evidence/design-pass/ready--1440.png  |
| ready  | mobile-360   | light | evidence/design-pass/ready--360.png   |
| menu   | desktop-1440 | light | evidence/design-pass/menu--1440.png   |
| menu   | mobile-360   | light | evidence/design-pass/menu--360.png    |
| dialog | desktop-1440 | light | evidence/design-pass/dialog--1440.png |
| dialog | mobile-360   | light | evidence/design-pass/dialog--360.png  |
| held   | desktop-1440 | light | evidence/design-pass/held--1440.png   |
| held   | mobile-360   | light | evidence/design-pass/held--360.png    |
| error  | desktop-1440 | light | evidence/design-pass/error--1440.png  |
| error  | mobile-360   | light | evidence/design-pass/error--360.png   |
| done   | desktop-1440 | light | evidence/design-pass/done--1440.png   |
| done   | mobile-360   | light | evidence/design-pass/done--360.png    |
| lead   | desktop-1440 | light | evidence/design-pass/lead--1440.png   |
| lead   | mobile-360   | light | evidence/design-pass/lead--360.png    |

## Findings

- Đã vá: hộp «còn căn, khách» hiện lẫn khung lỗi mạng (thuộc tính ẩn bị luật hiển thị đè) — sửa, chụp lại.
- Đã vá: hộp «còn căn, khách» còn nút «Gỡ» bấm được dù máy chủ vừa từ chối — nay chỉ còn «Thôi»; ghi vào việc 4 của kế
  hoạch.
- Chủ kho soi màn thật ở khổ điện thoại: nút chữ nhảy chỗ giữa các dòng và trái luật «…». Ba lối ở
  `evidence/design-pass/nut-tren-dong-360.png`; chủ kho chọn lối B («Áp lối B trong 18c», 17/12) — bản bấm thử đổi theo.
- Để sau: ảnh tối và khổ 414, 1024 chụp trên màn thật ở S3 (E14, E15), vì trang tĩnh không mang token màu của kho.
