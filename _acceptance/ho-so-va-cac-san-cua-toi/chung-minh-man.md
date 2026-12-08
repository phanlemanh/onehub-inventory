# Chứng minh màn — ho-so-va-cac-san-cua-toi

Hàng IA-2 có ba màn trong `screens:`: `profile` (Hồ sơ, màn mới, màn mẫu của họ mới «Trang cài đặt»), `my-companies`
(Các sàn của tôi, màn mới, theo mẫu Hồ sơ) và `appearance` (Giao diện của IA-1, nay theo mẫu Hồ sơ qua khối dùng chung,
người nhìn không thấy khác). Họ «Trang cài đặt» mở theo luật 32 của đợt (giám sát G-0712-68, G-0712-69): tệp họ
`design/patterns/trang-cai-dat.md`, khuôn `SettingsRow`. Ảnh cạnh màn mẫu chụp từ bài trình duyệt E2 của hàng này
(`HO_SO_ANH`), cùng người mẫu «[Tên] Hai Sàn», giao diện sáng.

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
| settings-3 | settings-3 | evidence/reui/settings-3.png | x |
| settings-3 | settings-2 | evidence/reui/settings-2.png | |
| settings-3 | settings-4 | evidence/reui/settings-4.png | |

### Ma trận trạng thái

Đo trên trang Hồ sơ của tôi (màn mẫu của họ «Trang cài đặt»): trang dựng ở máy chủ từ phiên, chỉ xem, không lưu gì.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | không áp | Trang dựng ở máy chủ từ phiên đã đọc; không tải gì sau khi hiện |
| Trống | không áp | Người đã đăng nhập luôn có tên và email; chưa đăng nhập thì qua đăng nhập (dòng Phiên hết hạn) |
| Không có dòng nào khớp | không áp | Trang không có ô lọc hay ô tìm |
| Lỗi | không áp | Không có yêu cầu nào sau khi trang hiện; lỗi đọc phiên là trang lỗi chung của khung |
| Một phần hỏng | không áp | Hai hàng đọc từ một phiên, không có phần nạp riêng |
| Chữ dài | đạt | tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts (AC-10: tên 60 ký tự xuống dòng, không cắt, không cuộn ngang ở 360 và 414); src/components/candidate/settings-row.test.tsx (giá trị dài không mang truncate) |
| Không đủ quyền | không áp | Mọi vai đều mở được; trang chỉ hiện tên và email của chính người |
| Xung đột khi lưu | không áp | Trang chỉ xem |
| Phiên hết hạn | đạt | tests/e2e-db/ho-so-va-cac-san-cua-toi.spec.ts (AC-3: chưa đăng nhập mở /settings/profile thì qua đăng nhập rồi về đúng địa chỉ) |
| Mất mạng khi lưu | không áp | Trang chỉ xem |
| Link hết hạn | không áp | Màn nội bộ |

### Khối

Khối «hàng cài đặt» mới của hàng này (luật 32 của đợt, G-0712-68), ghép từ `Item` theo dáng ReUI settings-3; sổ khối
`design/intake/hang-cai-dat.yaml`.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| settings-3 | reui | hàng cài đặt (`settings row`, `preferences list`, `account settings`) | settings-2 | settings-2 là cả một khung có đầu và chân lưu chung; trang cài đặt của kho lưu từng điều khiển tại chỗ | ghép từ thành phần |
| PageHeader | trong-kho | | | | |
| Item | trong-kho | | | | |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| settings-3 | hàng: tên và câu mô tả bên trái, điều khiển cuối hàng | lấy | đúng việc của trang cài đặt; dựng bằng Item của kho |
| settings-3 | khung chung, đường kẻ giữa các hàng | lấy | các hàng của một chỗ đọc thành một nhóm (chủ kho thấy hai lối ở Cổng Phạm vi) |
| settings-3 | đầu khung (tiêu đề và câu của nhóm) | bỏ | đầu trang «Cài đặt › <chỗ>» đã nói tên chỗ (design/ia.md T-3) |
| settings-3 | chân khung «Reset» và «Save changes» | bỏ | mỗi điều khiển lưu ngay tại chỗ, không có nút lưu chung |
| settings-3 | huy hiệu cạnh tên hàng («Required», «Upgrade to Pro») | bỏ | không hàng nào của nhóm Cá nhân cần; huy hiệu «Đang làm» đứng ở cuối hàng như điều khiển |

## Màn my-companies

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/dang-nhap.md | chọn sàn ở màn đăng nhập, đổi sàn trong menu tài khoản | hai lối đổi sàn cũ (thanh trên, menu tài khoản) giữ nguyên; trang dùng đúng cửa đổi sàn của hai lối ấy | không có gì của Quỹ hàng bị bỏ | lối A trang Kiến trúc thông tin (chủ kho 04/12): các sàn mình thuộc và đổi sàn trong nhóm Cá nhân |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| settings-page | theo mẫu | Mỗi sàn một hàng cài đặt như Hồ sơ; điều khiển ở cuối hàng là huy hiệu «Đang làm» hay nút «Đổi sang» |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/my-companies-360.png | evidence/profile-360.png | [Tên] Hai Sàn, sáng |
| 414 | evidence/my-companies-414.png | evidence/profile-414.png | [Tên] Hai Sàn, sáng |
| 1024 | evidence/my-companies-1024.png | evidence/profile-1024.png | [Tên] Hai Sàn, sáng |
| 1440 | evidence/my-companies-1440.png | evidence/profile-1440.png | [Tên] Hai Sàn, sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: một khung viền tròn giữa vùng nội dung, rộng như khung Hồ sơ của tôi |
| Hàng: tên trái, giá trị hay điều khiển cuối hàng | giống | ảnh 1024: tên sàn bên trái, «Đang làm» hay «Đổi sang» ở cuối hàng |
| Chữ dài xuống dòng | giống | ảnh 360: tên sàn dài xuống dòng, nút vẫn trong màn |
| Trạng thái chờ, lỗi, không đủ quyền | khác — có lý do | _acceptance/ho-so-va-cac-san-cua-toi/design.md (bảng trạng thái: đang chuyển tắt mọi nút, chuyển hỏng có dòng báo dưới danh sách) |
| Chữ và nhãn | giống | ảnh 1440: đầu trang «Cài đặt › Các sàn của tôi» như «Cài đặt › Hồ sơ của tôi» |
| Điện thoại | giống | ảnh 360: cùng khung một cột, nút «Đổi sang» đủ vùng chạm 44 px |

### Ứng viên ReUI

Khối «hàng cài đặt» nhập ở màn profile; cùng nhóm ứng viên.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| settings-3 | settings-3 | evidence/reui/settings-3.png | x |
| settings-3 | settings-2 | evidence/reui/settings-2.png | |
| settings-3 | settings-4 | evidence/reui/settings-4.png | |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| settings-3 | reui | hàng cài đặt (khối nhập ở màn profile) | settings-2 | như ở màn profile | ghép từ thành phần |
| PageHeader | trong-kho | | | | |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| TouchTarget | trong-kho | | | | |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| settings-3 | hàng: tên và câu mô tả bên trái, điều khiển cuối hàng | lấy | đúng việc của trang cài đặt; dựng bằng Item của kho |
| settings-3 | khung chung, đường kẻ giữa các hàng | lấy | các hàng của một chỗ đọc thành một nhóm (chủ kho thấy hai lối ở Cổng Phạm vi) |
| settings-3 | đầu khung (tiêu đề và câu của nhóm) | bỏ | đầu trang «Cài đặt › <chỗ>» đã nói tên chỗ (design/ia.md T-3) |
| settings-3 | chân khung «Reset» và «Save changes» | bỏ | mỗi điều khiển lưu ngay tại chỗ, không có nút lưu chung |
| settings-3 | huy hiệu cạnh tên hàng («Required», «Upgrade to Pro») | bỏ | không hàng nào của nhóm Cá nhân cần; huy hiệu «Đang làm» đứng ở cuối hàng như điều khiển |

## Màn appearance

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/app-shell.md | sáng và tối của App Shell, chọn trong menu tài khoản | trọn màn Giao diện của IA-1 | không có gì bị bỏ | hàng này chỉ đưa hàng «Chế độ màu» sang khối dùng chung, người nhìn không thấy khác |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| settings-page | theo mẫu | IA-1 ghi họ rỗng và hẹn mở họ «trang cài đặt» khi IA-2 thêm Hồ sơ và Các sàn của tôi (`_acceptance/mot-cho-cai-dat/chung-minh-man.md`) |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/appearance-360.png | evidence/profile-360.png | [Tên] Hai Sàn, sáng |
| 414 | evidence/appearance-414.png | evidence/profile-414.png | [Tên] Hai Sàn, sáng |
| 1024 | evidence/appearance-1024.png | evidence/profile-1024.png | [Tên] Hai Sàn, sáng |
| 1440 | evidence/appearance-1440.png | evidence/profile-1440.png | [Tên] Hai Sàn, sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: hàng «Chế độ màu» trong một khung viền tròn như Hồ sơ của tôi |
| Hàng: tên trái, giá trị hay điều khiển cuối hàng | giống | ảnh 1024: «Chế độ màu» và câu mô tả bên trái, ba nút cuối hàng |
| Chữ dài xuống dòng | giống | ảnh 360: câu mô tả xuống dòng, ba nút xuống dưới tên |
| Trạng thái chờ, lỗi, không đủ quyền | khác — có lý do | _acceptance/mot-cho-cai-dat/chung-minh-man.md (Giao diện của IA-1 lưu trên máy, không có yêu cầu nào tới máy chủ) |
| Chữ và nhãn | giống | ảnh 1440: đầu trang «Cài đặt › Giao diện» |
| Điện thoại | giống | ảnh 360: cùng khung một cột như Hồ sơ của tôi |

### Ứng viên ReUI

Khối «hàng cài đặt» nhập ở màn profile; cùng nhóm ứng viên.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| settings-3 | settings-3 | evidence/reui/settings-3.png | x |
| settings-3 | settings-2 | evidence/reui/settings-2.png | |
| settings-3 | settings-4 | evidence/reui/settings-4.png | |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| settings-3 | reui | hàng cài đặt (khối nhập ở màn profile) | settings-2 | như ở màn profile | ghép từ thành phần |
| PageHeader | trong-kho | | | | |
| ButtonGroup | trong-kho | | | | |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| settings-3 | hàng: tên và câu mô tả bên trái, điều khiển cuối hàng | lấy | đúng việc của trang cài đặt; dựng bằng Item của kho |
| settings-3 | khung chung, đường kẻ giữa các hàng | lấy | các hàng của một chỗ đọc thành một nhóm (chủ kho thấy hai lối ở Cổng Phạm vi) |
| settings-3 | đầu khung (tiêu đề và câu của nhóm) | bỏ | đầu trang «Cài đặt › <chỗ>» đã nói tên chỗ (design/ia.md T-3) |
| settings-3 | chân khung «Reset» và «Save changes» | bỏ | mỗi điều khiển lưu ngay tại chỗ, không có nút lưu chung |
| settings-3 | huy hiệu cạnh tên hàng («Required», «Upgrade to Pro») | bỏ | không hàng nào của nhóm Cá nhân cần; huy hiệu «Đang làm» đứng ở cuối hàng như điều khiển |
