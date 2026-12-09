# Chứng minh màn — bang-quyen-va-nhat-ky

Họ và dáng của hai màn là lời chủ kho ở Hỏi-4 (sổ d-13); dòng `Chọn` của nhóm `màn` để trống tới khi chủ kho chọn.
Ảnh trên bản chạy của từng lối: `design-pass.md`, ảnh so ba lối cạnh nhau `anh/so-roles-1440.png`, `anh/so-admin-log-1440.png`.

## Màn roles

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | Quỹ hàng không có trang xem quyền; quyền nằm trong mã (vai cố định của từng thao tác) | bốn vai cố định, «Toàn sàn» / «Của tôi» là hai phạm vi | không có gì để bỏ | Quyết định 0016 đặt bảng quyền thành dữ liệu sinh (`ontology/actions.yaml`); trang đọc đúng bảng ấy, Quỹ hàng chưa từng bày nó ra |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| settings-page | theo mẫu | Lối khuyên A và lối B ở họ Trang cài đặt với khối hàng cài đặt của IA-2 (lời G ở I-0912-2, điều c). Lối C (ma trận theo `settings-11`) là họ mới — quyền của chủ kho ở Hỏi-4 |

### Hướng

| Hướng | Ảnh | Chọn |
| --- | --- | --- |
| A — họ Trang cài đặt: nhóm thực thể, mỗi thao tác một hàng, cuối hàng ghi vai và phạm vi | anh/roles-A-1440.png | chọn |
| B — họ Trang cài đặt, bốn thẻ vai ở đầu, mỗi thẻ là các việc vai ấy làm được (theo `settings-5`) | anh/roles-B-1440.png | |
| C — ma trận: cột thao tác ghim, bốn cột vai, ô chữ (theo `settings-11`) | anh/roles-C-1440.png | |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | settings-11 | evidence/reui-settings-11.png | |
| màn | solution-users-3 | evidence/reui-solution-users-3.png | |
| màn | settings-5 | evidence/reui-settings-5.png | |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/roles-360.png | evidence/profile-360.png | [Sàn BQ] một Quản trị sàn, sáng |
| 414 | evidence/roles-414.png | evidence/profile-414.png | [Sàn BQ] một Quản trị sàn, sáng |
| 1024 | evidence/roles-1024.png | evidence/profile-1024.png | [Sàn BQ] một Quản trị sàn, sáng |
| 1440 | evidence/roles-1440.png | evidence/profile-1440.png | [Sàn BQ] một Quản trị sàn, sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1024: nhóm hàng trong khung viền tròn ở vùng nội dung, cột Cài đặt bên trái như Hồ sơ của tôi |
| Hàng: tên trái, giá trị hay điều khiển cuối hàng | giống | ảnh 1024: tên thao tác bên trái, các vai kèm phạm vi ở cuối hàng; hàng chỉ xem, không có điều khiển |
| Chữ dài xuống dòng | giống | ảnh 360: danh sách vai dài xuống dòng dưới tên thao tác, không cắt, trang không cuộn ngang |
| Trạng thái chờ, lỗi, không đủ quyền | khác — có lý do | tests/e2e-db/bang-quyen-va-nhat-ky.spec.ts («ai mở trang quyền»: ba vai không phải Quản trị sàn thấy «Không đủ quyền», không hàng nào; trang dựng xong trên máy chủ từ bảng sinh nên không có lúc chờ hay lỗi tải) |
| Chữ và nhãn | giống | ảnh 1440: đầu trang «Cài đặt › Bảng quyền» như «Cài đặt › Hồ sơ của tôi» |
| Điện thoại | giống | ảnh 360: cùng khung một cột, giá trị xuống dưới tên |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| SettingsRow | trong-kho | | | | |
| PageHeader | trong-kho | | | | |

## Màn admin-log

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | Sự kiện đổi cấu hình chỉ thêm, ghi người và vai lúc làm (hàng 82 của Quỹ hàng); khối nhật ký `solution-dev-ops-2` được ghi nhận ở đó | chỉ thêm, ghi người và vai lúc làm, chép cấu hình đã có khi bật | biểu đồ số sự kiện, xuất tệp, dò IP, xem khác biệt từng lần đổi | Câu giao là «tra được ai đã đổi»; giá trị cũ, mới không vào nhật ký (sổ d-7, AC-5), nên không có gì để so khác biệt |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| settings-page | theo mẫu | Lối khuyên A ở họ Trang cài đặt (lời G ở I-0912-2, điều c): nhóm theo ngày, một việc một hàng. Lối B là họ Danh sách khung (màn Thành viên); lối C (bảng bốn cột theo `solution-dev-ops-2`) là họ mới — quyền của chủ kho ở Hỏi-4 |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-dev-ops-2 | evidence/reui-solution-dev-ops-2.png | |
| màn | timeline-5 | evidence/reui-timeline-5.png | |
| màn | list-5 | evidence/reui-list-5.png | |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/admin-log-360.png | evidence/profile-360.png | [Sàn BQ] một Quản trị sàn, sáng |
| 414 | evidence/admin-log-414.png | evidence/profile-414.png | [Sàn BQ] một Quản trị sàn, sáng |
| 1024 | evidence/admin-log-1024.png | evidence/profile-1024.png | [Sàn BQ] một Quản trị sàn, sáng |
| 1440 | evidence/admin-log-1440.png | evidence/profile-1440.png | [Sàn BQ] một Quản trị sàn, sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1440: khung viền tròn giữa vùng nội dung, rộng như khung Hồ sơ của tôi; ô chọn loại ở trên khung |
| Hàng: tên trái, giá trị hay điều khiển cuối hàng | giống | ảnh 1440: câu việc và người làm bên trái, giờ ở cuối hàng |
| Chữ dài xuống dòng | giống | ảnh 360: câu việc dài xuống dòng trong hàng, giờ vẫn trong màn |
| Trạng thái chờ, lỗi, không đủ quyền | khác — có lý do | tests/e2e/bang-quyen-va-nhat-ky.spec.ts («bốn khổ»: trống, lỗi, đang tải thêm, tải thêm lỗi và không đủ quyền, mỗi trạng thái một câu viết trước) |
| Chữ và nhãn | giống | ảnh 1440: đầu trang «Cài đặt › Nhật ký quản trị» như «Cài đặt › Hồ sơ của tôi» |
| Điện thoại | giống | ảnh 360: cùng khung một cột |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| SettingsRow | trong-kho | | | | |
| PageHeader | trong-kho | | | | |
