---
slug: tra-loi-thanh-ket-qua-goi
at: 2026-12-24
route: ["Hộp thư", "Hôm nay, ngăn nhắn", "Cài đặt › Zalo của sàn"]
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: ["anh/homnay-A-360.webp", "anh/homnay-B-360.webp", "anh/homnay-C-360.webp", "anh/homnay-C.webp", "anh/caidat.webp", "anh/caidat-bat.webp"]
divergence: open — chờ chủ kho chọn ở Cổng Phạm vi
ds_skill: inventory-ui
states: [suggest-kept, suggest-price, suggest-review, suggest-pick, suggest-saved, suggest-unsure, suggest-newer, suggest-none, today-suggest, today-prefilled, reading-off, reading-on]
breakpoints: [mobile-360, desktop-1280]
themes: [light, dark]
patched: ["so ba lối của Hôm nay trên cùng khổ điện thoại, vì trên máy tính lối C nhỏ quá không so được", "bốn câu dưới công tắc viết trọn, không cắt bằng dấu ba chấm", "còn phải chọn căn thì không có «Sửa»"]
deferred: ["chọn căn khi mỗi căn một giá khác («Hạ…», «Tăng…»)", "đang ghi, căn vừa đổi, không còn giữ căn, lỗi máy chủ, hết lượt, chưa bật được, bản sửa chưa lưu: chỉ có chữ trong bảng trạng thái, chụp khi dựng", "khổ 414 và 1024"]
---

Khung Hộp thư, ngăn kết quả cuộc gọi, khung trang và dòng việc là mã thật của kho (Hộp thư ở `0b91983d9`), dữ liệu mẫu. Khối gợi ý, ngăn nhắn của Hôm nay
(theo hồ sơ ZL-5 ở `255fbbc7d`) và công tắc là bản vẽ bằng đúng khối của kho. Cách dựng lại: `ban-mau/`. Ảnh tối đã xem nhưng không đưa lên trang.
