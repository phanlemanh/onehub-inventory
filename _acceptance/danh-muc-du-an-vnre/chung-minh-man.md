# Chứng minh màn — danh-muc-du-an-vnre

Hai màn: `company-layer` (Cài đặt của sàn, thêm phần «Dự án chờ khớp») và `inventory` (Bảng hàng: ô Dự án ở bản nháp và hồ sơ thêm phường).
Bản này là phần của Cổng Phạm vi; ảnh cạnh màn mẫu, mặt so và bảng khối làm lúc thi công.

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi sàn một lớp cài đặt riêng, giá trị cả sàn đọc được | dự án sàn tự tạo là dòng riêng của sàn, cả sàn cùng thấy | đẩy dự án của sàn lên danh mục chung | chỗ nối là của sàn; danh mục chung chỉ đổi qua đường nạp danh mục |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); hàng này thêm một phần cùng khuôn với «Căn chờ khớp» |

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới thay Google Sheet, đầu chủ đi từ Dự án tới Phân khu, Toà, Tầng | dự án là cấp đầu của cách làm việc theo địa lý | chữ «khu» thay cho «dự án» | hàng này chỉ thêm phường ở dòng gợi ý của ô Dự án |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng này không đổi khuôn lưới |

### Ứng viên ReUI

Ô Dự án giữ nguyên khối đã chọn ở hàng `du-an-cho-khop`; hai ảnh chép từ hồ sơ ấy.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/reui/autocomplete.png | x |
| màn | c-combobox-6 | evidence/reui/c-combobox-6.png | |
