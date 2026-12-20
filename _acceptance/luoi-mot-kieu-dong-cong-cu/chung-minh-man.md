# Chứng minh màn — luoi-mot-kieu-dong-cong-cu

Tệp này mang phần mà hợp đồng `approved` phải có. Ma trận trạng thái, ảnh cạnh màn mẫu, mặt so và bảng khối viết khi có mã
thật, trước lượt chấm.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | Sheet lọc bằng cột, ẩn hiện cột trên dòng công cụ của bảng | dòng công cụ của BH-4: «Trạng thái» bên trái, Góc nhìn và «Hiển thị» rồi «Toàn màn hình» bên phải | không bỏ gì trên dòng công cụ; thêm «Thêm căn» khi toàn màn hình | chủ kho 19/12 «Thống nhất hết về một nguyên tắc và nằm bên phải»; Cổng Phạm vi ký 19/12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này lấy dòng công cụ của nó làm kiểu chung, vùng lưới giữ nguyên khuôn |

### Ứng viên ReUI

Dùng lại ba khối Lưới đã soi ở hàng BH-4 (`bang-hang-mot-dong-cong-cu`), vì hàng này đem đúng dòng công cụ ấy sang các bảng
khác. `data-grid-columns-4` cùng hình (lọc trái, cách xem phải). Không khối nào được cài: dòng công cụ dựng bằng thành phần
đã có trong kho, hàng này không thêm khối mới.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |
| màn | data-grid-filtering-2 | evidence/reui/data-grid-filtering-2.png | |
| màn | data-grid-base-6 | evidence/reui/data-grid-base-6.png | |

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | danh sách → chi tiết, lưới `solution-crm-3`, hồ sơ người `solution-crm-4` | danh sách → hồ sơ cạnh bảng; lọc theo loại liên hệ ở cột trái | nút «Cột» riêng ở bên trái dòng công cụ, dấu cộng trên «Thêm liên hệ» | chủ kho 19/12 «Thống nhất hết về một nguyên tắc và nằm bên phải»; Cổng Phạm vi ký 19/12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | họ Lưới ghi màn mẫu là inventory (`design/patterns/luoi.md`); hàng này đưa dòng công cụ về đúng kiểu của màn mẫu, không đổi bố cục khác |

## Màn sent

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md | thẻ `wishlist-4`; MVP đã đổi có chủ ý sang cùng Lưới với Bảng hàng | danh sách link trên Lưới chung, mở chi tiết cạnh bảng | nút «Cột» riêng ở bên trái dòng công cụ; cỡ lớn của «Gửi căn» | chủ kho 19/12 «Thống nhất hết về một nguyên tắc và nằm bên phải»; Cổng Phạm vi ký 19/12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | họ Lưới ghi màn mẫu là inventory (`design/patterns/luoi.md`); hàng này đưa dòng công cụ về đúng kiểu của màn mẫu, không đổi bố cục khác |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi mục một khung, khối settings-3 | mỗi phần của Cài đặt là một vùng Lưới, như các hàng trước đã chọn | nút «Cột» riêng ở bên trái dòng công cụ của cả năm phần | chủ kho 19/12 «Thống nhất hết về một nguyên tắc và nằm bên phải»; Cổng Phạm vi ký 19/12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | họ Lưới ghi màn mẫu là inventory (`design/patterns/luoi.md`); hàng này đưa dòng công cụ về đúng kiểu của màn mẫu, không đổi bố cục khác |
