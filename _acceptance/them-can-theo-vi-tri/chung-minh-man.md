# Chứng minh màn — them-can-theo-vi-tri

Một màn: `inventory`, Bảng hàng, màn mẫu của họ Lưới. Hàng này đổi ruột khe `draft-unit` của bản nháp «Căn mới» và ô ở dòng thêm.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | gõ mã căn là đủ thông tin; thuộc tính căn tự điền từ danh mục và khoá lại | gõ mã là lối nhanh nhất; thông tin từ danh mục là chữ đọc | mã là lối duy nhất; chữ «Mã căn» | issue #327 mục 1: người dùng hiểu «mã căn» là thứ máy tự cấp, và người không nhớ mã thì không có lối vào |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); bản nháp theo `design/patterns/ho-so-can.md`, khuôn không đổi |

### Ứng viên ReUI

Ô «Căn» và ba ô vị trí dùng khối gợi ý đang có: luật T5 chỉ cho một khối, chủ kho đã chọn khối ấy ở hàng `khuon-tao-moi-va-luat-truong`.
Hai ảnh chép từ `_acceptance/them-can/evidence/reui/`, dựng cùng chỗ ở ô mã. Ba lối bố cục của Hỏi-1 nằm ở `phac/`.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/reui/autocomplete.png | x |
| màn | c-combobox-6 | evidence/reui/c-combobox-6.png | |
