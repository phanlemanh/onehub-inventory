# Chứng minh màn — lien-he-da-gui-tim-va-the

Hàng BH-10 không thêm màn: Liên hệ có một ô tìm ở đầu dòng công cụ, và dạng thẻ trên điện thoại.

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | nhà Liên hệ danh sách → chi tiết (lưới `solution-crm-3`); việc chính là tìm theo tên hay số, lọc theo loại; số che chỉ ba số cuối, không vào địa chỉ | tìm theo tên hay số ngay trên màn; lọc theo loại; số che, không vào địa chỉ | không bỏ gì ở phần tìm | trang ấy ghi tìm theo tên hay số là việc chính của màn; bản này bỏ ô tìm từ 13/11, nay đưa về |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đã thuộc họ Lưới từ hàng 13a; Bảng hàng là màn mẫu, và cũng là màn đã có dạng thẻ trên điện thoại |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-3 | evidence/reui/solution-crm-3.png | x |
| màn | solution-users-1 | evidence/reui/solution-users-1.png | |
| màn | data-grid-filtering-2 | evidence/reui/data-grid-filtering-2.png | |

Không chọn lại khối của màn: `solution-crm-3` là khối Quỹ hàng đã chọn. Ba khối để xem chỗ đặt ô tìm. Không khối nào được cài: ô tìm ghép từ `InputGroup`
của kho, đúng như ô tìm trong Hộp thư.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| InputGroup | trong-kho | | | | ô tìm, cùng cách ghép với Hộp thư |
| PhoneList | trong-kho | | | | danh sách thẻ của Bảng hàng, nội dung thẻ là của Liên hệ |
| Badge | trong-kho | | | | loại liên hệ trên thẻ |
| DataRegion | trong-kho | | | | một khai báo tuỳ chọn cho ô tìm |
