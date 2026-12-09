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

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| SettingsRow, SettingsGroup, SettingsValue | trong-kho | | | | |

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

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| SettingsRow, SettingsGroup, SettingsValue | trong-kho | | | | |
