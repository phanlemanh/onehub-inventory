# Chứng minh màn — noi-zalo-cua-san

Dáng của màn là lời chủ kho ở Hỏi-2: chọn lối A, 22/12/2026. Ảnh so ba lối: `anh/so-loi-1440.jpg`,
`anh/so-loi-360.jpg`.

## Màn company-zalo

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không nối Zalo | không có | không có gì để giữ | không có gì để bỏ | Hộp thư Zalo là việc mới của kho này (đợt zalo-1) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| settings-page | theo mẫu | Một chỗ của Cài đặt, mỗi điều một hàng, như Hồ sơ của tôi |

### Hướng

| Hướng | Ảnh | Chọn |
| --- | --- | --- |
| A — hàng cài đặt, mã trong hộp | anh/loi-A-da-noi-1440.png | x |
| B — mã nằm ngay trong trang | anh/loi-B-cho-quet-1440.png | |
| C — một thẻ gọn, mã trong hộp (theo `settings-16`) | anh/loi-C-da-noi-1440.png | |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | settings-16 | evidence/reui/settings-16.png | |
| màn | settings-4 | evidence/reui/settings-4.png | |
| màn | profile-4 | evidence/reui/profile-4.png | |
| CodeDialog | dialog-2 | evidence/reui/dialog-2.png | |
| CodeDialog | dialog-1 | evidence/reui/dialog-1.png | |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/company-zalo-360.png | evidence/profile-360.png | [Sàn ZL] một Quản trị sàn, Zalo đã nối, sáng |
| 414 | evidence/company-zalo-414.png | evidence/profile-414.png | [Sàn ZL] một Quản trị sàn, Zalo đã nối, sáng |
| 1024 | evidence/company-zalo-1024.png | evidence/profile-1024.png | [Sàn ZL] một Quản trị sàn, Zalo đã nối, sáng |
| 1440 | evidence/company-zalo-1440.png | evidence/profile-1440.png | [Sàn ZL] một Quản trị sàn, Zalo đã nối, sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: nhóm hàng trong khung viền tròn giữa vùng nội dung, rộng như khung Hồ sơ của tôi, cột Cài đặt bên trái |
| Hàng: tên trái, giá trị hay điều khiển cuối hàng | giống | ảnh 1440: tên và câu mô tả bên trái, giá trị ở cuối hàng; nút «Ngắt» ở cuối hàng Trạng thái |
| Chữ dài xuống dòng | giống | ảnh 360: người nối kèm giờ xuống dòng trong hàng, không cắt, trang không cuộn ngang |
| Trạng thái chờ, lỗi, không đủ quyền | khác — có lý do | tests/e2e-db/zalo-cua-san.spec.ts («mọi trạng thái»: sáu trạng thái của màn và sáu bước của hộp mã, mỗi cái một câu viết trước; «ai mở được màn»: ba vai kia thấy «Không đủ quyền») |
| Chữ và nhãn | giống | ảnh 1440: đầu trang «Cài đặt › Zalo của sàn» như «Cài đặt › Hồ sơ của tôi» |
| Điện thoại | giống | ảnh 360: cùng khung một cột, giá trị và nút xuống dưới tên |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| CodeDialog | ve-tay | `tra.mjs qr code`, `scan code`, `pairing`, `two-factor`, `authenticator` (ghim 2026-11-11) | dialog-2 | Kho ReUI không có khối quét mã; dialog-2 là hộp biểu mẫu, không có chỗ cho một mã đổi theo thời gian và dòng báo bước | |
