# Chứng minh màn — bang-hang-du-cot

Hàng 3i không thêm màn: thêm ba cột Loại hình, Tầng, Hướng vào Bảng hàng. Bản này soạn ở bước thiết kế; ma trận trạng thái
và kết quả đo điền khi đã dựng.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | mỗi cột một ô lọc đúng kiểu, cộng dồn; thấy hết trong một màn, không bắt mở từng căn | ba thông tin là cột của bảng, lọc ở đầu cột như mọi cột khác | bộ lọc riêng ngoài bảng | Đầu chủ tìm căn theo hướng và tầng đang phải mở từng hồ sơ |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng này thêm ba cột, không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4. Hàng này không lấy thêm khối nào.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | thêm ba cột sửa được; hai khai báo tuỳ chọn trên cột |
| FilterStrip | trong-kho | | | | dải «Đang lọc» nói chữ loại hình, không nói mã |
