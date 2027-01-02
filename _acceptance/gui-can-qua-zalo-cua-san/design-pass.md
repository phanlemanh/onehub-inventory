---
slug: gui-can-qua-zalo-cua-san
at: 2026-12-24T15:10:00Z
route: ban-mau/ngan.html?state=… (trang tĩnh, dữ liệu bịa, không nối Zalo)
material: static-mockup
context: host-embedded
context_scenes: [anh/ngan-san-sang-1440.png]
reaction: nac-1 (anh-gui-kem-trang)
divergence: closed — chủ kho chọn cùng ngăn ngày 08/12 («Dựng thử cho tôi cùng ngăn»); hàng này không đổi khuôn
ds_skill: inventory-ui
states: [san-sang, chua-chon, luu-khach, chua-tim, chua-ban, doi-gia, qua-tran, da-gui-xong, chua-di, da-gui, da-gui-mo]
breakpoints: [mobile-360, mobile-414, tablet-1024, desktop-1440]
themes: [light, dark]
patched: 3
deferred: 2
---
# design-pass — gui-can-qua-zalo-cua-san

Ngăn vẽ trên ảnh chụp Bảng hàng thật ở 1440. Khung ngăn, khối người Zalo và lưới Đã gửi là bản vẽ lại.

## Ma trận capture

19 ảnh ở `anh/`: ngăn sẵn sàng ở 1440, 1024, 414, 360, sáng và tối; tám trạng thái khác của ngăn ở 1440, hai trong số ấy ở 360; Đã gửi ở 1440 và 360, một dòng đang mở ở 1440.

## Findings

- Đã sửa: bản cũ tách mỗi căn một khối nên trông như nhiều tin, nay một khối «Khách sẽ nhận»; hai ô «Gửi như ở đây» bỏ vì không ai cần tắt; ảnh điện thoại từng cắt lệch.
- Để vòng dựng: phông Inter thật trong ngăn; vị trí con trỏ khi bàn phím điện thoại mở.
