---
slug: noi-zalo-cua-san
at: 2026-12-22T02:00:00Z
route: bản mẫu đã cất ở ban-mau/ (chạy ở máy dãy V ngày 22/12, dữ liệu mẫu, không nối Zalo)
material: real-screen-mockups
context: host-embedded
context_scenes: []
reaction: nac-1 (anh-gui-kem-trang)
options: anh/so-loi-1440.jpg · anh/so-loi-360.jpg · anh/so-bao-1440.jpg · anh/so-bao-360.jpg
divergence: open — chờ chủ kho ở Hỏi-2 và Hỏi-3
ds_skill: inventory-ui
states: [chua-noi, lay-ma, cho-quet, da-quet, het-ma, da-noi, mat-ket-noi, het-phien, hoi-ngat, da-ngat, khong-quyen]
breakpoints: [mobile-360, mobile-414, tablet-1024, desktop-1440]
themes: [light, dark]
patched: 3
deferred: 2
---
# design-pass — noi-zalo-cua-san

Bản bấm được trong App Shell thật: `?loi=A|B|C&state=…` cho màn, `?bao=A|B|C` cho chỗ báo hết phiên. Mã QR là hình mẫu,
không quét được. Mã nguồn bản mẫu cất ở `ban-mau/` (đuôi `.txt`), không nằm trong mã chạy: luật kho cấm một màn tự
dựng hộp thoại, nên bản thật phải có hộp mã trong bộ thành phần chung.

## Lối của màn

- **A (khuyên)** — hàng cài đặt như Hồ sơ của tôi; mã hiện trong hộp.
- **B** — mã nằm ngay trong trang, cạnh ba điều cần biết; nối xong thì trang đổi thành các hàng như A.
- **C** — một thẻ gọn theo ReUI `settings-16`; mã hiện trong hộp.

## Lối của lời báo

- **A (khuyên)** — dải trên mọi màn, có nút «Quét lại mã».
- **B** — chấm đỏ ở mục Cài đặt.
- **C** — một dòng đầu màn Hôm nay.

## Ma trận capture

45 ảnh ở `anh/`: ba lối × bốn trạng thái ở 1440 và 360; lối A đủ mọi trạng thái ở 1440, thêm 414, 1024 và chế độ tối; ba lối
lời báo ở 1440 và 360. Năm tờ so cạnh nhau: `anh/so-*.jpg`, `anh/trang-thai-A-1440.jpg`.

## Findings

- Lượt chụp đầu ra toàn trang lỗi mà lệnh chụp vẫn báo đạt; đã sửa bản mẫu, và lệnh chụp nay đỏ khi gặp trang lỗi (đã sửa).
- Dải báo nằm cạnh nội dung thay vì ở trên, làm tràn ngang ở 360 (đã sửa).
- «Kết nối đang sống.» nghe như chữ máy; đổi thành «Sản phẩm đang nhận tin tới số này.» (đã sửa).
- Lối C ở 360 cắt mất giờ tin gần nhất và lý do hết phiên; để nguyên vì đó là giá thật của lối ấy (để lại).
- Ảnh chụp trước lần phản biện: chưa có tên người quét ở bước «Đã quét» và câu gỡ thiết bị ở hộp «Ngắt»; dựng ở bản thật (để lại).
