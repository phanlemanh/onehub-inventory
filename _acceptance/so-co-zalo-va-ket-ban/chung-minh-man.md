# Chứng minh màn — so-co-zalo-va-ket-ban

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng ZL-4 thêm một khối Zalo vào phần
«Chủ nhà» đã có của hồ sơ căn; không thêm màn, phần, ngăn hay hộp thoại, không đổi lưới.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | số chủ nhà là tài sản của đầu chủ | số chỉ đầu chủ giữ căn và trưởng nhóm thấy, nên cũng chỉ họ xem trên Zalo và mời | không có khối Zalo nào ở Quỹ hàng để giữ | quyền đưa số ra Zalo không rộng hơn quyền xem số |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng ZL-4 chỉ thêm vào một phần của hồ sơ căn trong ngăn của màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4, ảnh chép từ `_acceptance/so-chu-nha/evidence/reui/`.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Item | trong-kho | | | | |
| Avatar | trong-kho | | | | |
| Textarea | trong-kho | | | | |
| RecordField | trong-kho | | | | |
| RowActions | trong-kho | | | | |
| Button | trong-kho | | | | |
