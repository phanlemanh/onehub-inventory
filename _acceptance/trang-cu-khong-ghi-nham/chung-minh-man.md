# Chứng minh màn — trang-cu-khong-ghi-nham

KÍN, theo hồ sơ. Hợp đồng không khai màn sản phẩm (`screens: []`): vòng này không dựng màn nào. Tệp này giữ bảng Khối cho
tệp thành phần mới duy nhất của vòng (quyết định 0023). Chủ kho duyệt lời và nút của hộp qua thẻ phạm vi ngày 30/12/2026; khối
này thì chủ kho CHƯA xem bằng hình lúc duyệt, ảnh kèm ở thẻ ký. Ứng viên ReUI đọc bằng `node tools/reui_catalog/tra.mjs` trên
danh mục ghim ngày 2026-11-11, ngày 30/12/2026. Hộp đứng ở khung chung nên mọi màn đều có; ghi dưới `contacts` là màn chụp ảnh.

## Màn contacts

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| OneWayDialog | ve-tay | `tools/reui_catalog` «alert dialog», «blocking dialog», «session expired», «reload page» | c-alert-dialog-1 | Ví dụ là câu hỏi hai nút và đóng được bằng Esc; hộp này chỉ có một lối ra. `FormDialog` của kho luôn có «Thôi» và dấu × | ghép từ `Dialog` và `Button` của kho, không đổi dáng |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| OneWayDialog | c-alert-dialog-1 | | |
| OneWayDialog | c-alert-dialog-7 | | |
