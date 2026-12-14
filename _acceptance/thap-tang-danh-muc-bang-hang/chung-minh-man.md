# Chứng minh màn — thap-tang-danh-muc-bang-hang

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới thay Google Sheet, lọc như Sheet; danh mục chung mọi sàn khoá lại | lọc bằng ô dưới tiêu đề cột; danh mục chung không ai trong sàn sửa được | lọc phân khu chỉ qua cây nơi chốn | câu giao của hàng đòi lọc Bảng hàng theo phân khu và dãy; khuôn lưới lọc bằng ô dưới đầu cột (Hỏi-4 của hồ sơ) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng NT-G thêm một cột có ô lọc, không đổi khuôn |

### Ứng viên ReUI

Không chọn khối nào: cột Phân khu dựng bằng cột có kiểu khai sẵn của lưới trong kho (khối `DataRegion`), như hai cột của
hàng thue-phi (ảnh chép từ `_acceptance/thue-phi/evidence/reui/`).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-5 | evidence/reui/data-grid-columns-5.png | |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | lớp riêng của sàn trên danh mục chung; căn sàn tự thêm chờ khớp | căn chờ khớp là dòng của sàn, khớp chỉ ghi khoá căn danh mục | đẩy căn của sàn lên danh mục | luật hàng 7e; hàng NT-G thêm dự án vào căn chờ để máy khớp căn thấp tầng trong đúng dự án |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); phần Căn chờ khớp thêm một cột và chọn nhiều dòng như lưới |
