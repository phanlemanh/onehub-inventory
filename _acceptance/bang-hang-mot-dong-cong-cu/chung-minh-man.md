# Chứng minh màn — bang-hang-mot-dong-cong-cu

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | Sheet lọc bằng cột: mỗi cột một ô lọc, trạng thái là một cột như mọi cột | lọc trạng thái là bộ lọc của cột Trạng thái — nút trên dòng công cụ và ô lọc cột là cùng một bộ lọc | dải sáu nút trạng thái riêng nằm trên một dòng của nó | chủ kho 16/12 17:02 «Gọn một nút, và như trong ảnh thì tôi cảm giác thiếu border, bổ sung border như cạnh dưới»; Cổng Phạm vi ký 19/12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng BH-4 chỉ gom dòng công cụ trên lưới thành một dòng, vùng lưới giữ nguyên khuôn |

### Ứng viên ReUI

Ba khối Lưới của ReUI soi ở bước thiết kế (ảnh chép từ hồ sơ `thue-phi` và `bang-hang-ban-doc`). `data-grid-columns-4`
cùng hình với bản thử (lọc trái, cách xem phải) nhưng hàng dựng bằng thành phần đã có trong kho (menu thả, nhóm nút),
nên không chọn khối nào để cài. `data-grid-filtering-2` là kiểu dải thẻ trạng thái có số mà chủ kho bỏ ngày 16/12.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |
| màn | data-grid-filtering-2 | evidence/reui/data-grid-filtering-2.png | |
| màn | data-grid-base-6 | evidence/reui/data-grid-base-6.png | |
