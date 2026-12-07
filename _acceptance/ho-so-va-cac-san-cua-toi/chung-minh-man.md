# Chứng minh màn — ho-so-va-cac-san-cua-toi

Hàng IA-2 có ba màn trong `screens:`: `profile` (Hồ sơ, màn mới, màn mẫu của họ mới «Trang cài đặt»), `my-companies`
(Các sàn của tôi, màn mới, theo mẫu Hồ sơ) và `appearance` (Giao diện của IA-1, nay theo mẫu Hồ sơ qua khối dùng chung,
người nhìn không thấy khác). Họ «Trang cài đặt» mở theo luật 32 của đợt (giám sát G-0712-68, G-0712-69): tệp họ
`design/patterns/trang-cai-dat.md`, khuôn `SettingsRow`. Mục «Ma trận trạng thái», «Khối», «Vùng», «Ảnh cạnh màn mẫu» và
«Mặt so» điền ở bước dựng (S3), trước khi hợp đồng sang `implemented`.

## Màn profile

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/app-shell.md | tên và email của người trong menu tài khoản | menu tài khoản vẫn hiện tên và email | không có gì của Quỹ hàng bị bỏ | lối A trang Kiến trúc thông tin (chủ kho 04/12): nhóm Cá nhân của Cài đặt có Hồ sơ, Giao diện, Các sàn của tôi |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| settings-page | màn mẫu mới | Trang cài đặt thứ hai trở đi mở họ «Trang cài đặt» (luật 32 của đợt, chủ kho 07/12 «Để tới trang thứ hai»); Hồ sơ là màn mẫu vì nó chỉ có hàng, không có điều khiển riêng của nó |

### Ứng viên ReUI

settings-3 có đúng dáng hàng cài đặt: tên và câu mô tả bên trái, điều khiển ở cuối hàng, các hàng chung một khung. settings-9
chọn bằng ô Select từng hàng; settings-4 là danh sách nhóm theo khung, hợp trang nhiều nhóm mục.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | settings-3 | evidence/reui/settings-3.png | x |
| màn | settings-9 | evidence/reui/settings-9.png | |
| màn | settings-4 | evidence/reui/settings-4.png | |

## Màn my-companies

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/dang-nhap.md | chọn sàn ở màn đăng nhập, đổi sàn trong menu tài khoản | hai lối đổi sàn cũ (thanh trên, menu tài khoản) giữ nguyên; trang dùng đúng cửa đổi sàn của hai lối ấy | không có gì của Quỹ hàng bị bỏ | lối A trang Kiến trúc thông tin (chủ kho 04/12): các sàn mình thuộc và đổi sàn trong nhóm Cá nhân |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| settings-page | theo mẫu | Mỗi sàn một hàng cài đặt như Hồ sơ; điều khiển ở cuối hàng là huy hiệu «Đang làm» hay nút «Đổi sang» |

## Màn appearance

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/app-shell.md | sáng và tối của App Shell, chọn trong menu tài khoản | trọn màn Giao diện của IA-1 | không có gì bị bỏ | hàng này chỉ đưa hàng «Chế độ màu» sang khối dùng chung, người nhìn không thấy khác |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| settings-page | theo mẫu | IA-1 ghi họ rỗng và hẹn mở họ «trang cài đặt» khi IA-2 thêm Hồ sơ và Các sàn của tôi (`_acceptance/mot-cho-cai-dat/chung-minh-man.md`) |
