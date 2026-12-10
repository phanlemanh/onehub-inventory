# Chứng minh màn — trang-khach

Hai màn trong hợp đồng: `share-page` (danh sách căn gửi khách, `/s/<mã>`) và `share-page-unit` (một căn,
`/s/<mã>/<vị trí>`). Cả hai thuộc họ mới `trang-khach` (câu hỏi `pattern:trang-khach` trên bảng quyết định thiết kế,
`design/waiting/pattern-trang-khach.json`). Ảnh hướng chụp trên bản bấm được `/s/proto/a`, `/s/proto/b` của bản phát triển
(dữ liệu mẫu, không cơ sở dữ liệu), cùng bốn căn mẫu cho mọi ảnh.

## Màn share-page

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md | `wishlist-3` thẻ ảnh vuông có huy hiệu trạng thái và nút «Quan tâm»; đầu trang mảnh có tên sàn và người gửi | thẻ ảnh vuông một cột, huy hiệu cho căn không còn bán, căn không còn bán mờ đi giữ chỗ, không vỏ, không lưu đệm | nút «Quan tâm», tên sàn và người gửi ở đầu trang | «Quan tâm» chưa có mã phạm vi MVP (design doc, Ngoài vòng); tên sàn và người gửi là Hỏi-4, khuyến nghị không để trang khỏi đọc dữ liệu người dùng (SP-4) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| trang-khach | họ mới | Năm họ của kho đều là màn của nhân viên sàn; dang-nhap gần nhất nhưng có ô nhập và nút, việc khác. Trang khách là trang ngoài App Shell cho người ngoài sàn, không đăng nhập, dựng từ luật ẩn. Câu bắt khi của hàng 17 đòi để lại nhóm khuôn này. Chủ kho chọn ở câu `pattern:trang-khach` |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | wishlist-3 | figures/ung-vien-wishlist-3.png | |
| màn | product-grid-4 | figures/ung-vien-product-grid-4.png | |

Khuyến nghị `wishlist-3` (lối A), đúng khối Quỹ hàng đã chọn: ảnh là thứ khách lướt đầu tiên trên điện thoại. Lối B dùng
thẻ căn `ListingCard` sẵn có trong kho (đã lấy từ `product-grid-4` ở hàng 2b) — thẻ ngang, ảnh nhỏ bên trái; thấy nhiều căn
hơn trên một màn nhưng ảnh nhỏ. Chủ kho chọn ở Cổng Phạm vi (Hỏi-3).

### Hướng

| Hướng | Ảnh | Động cơ | Đánh đổi | Chọn |
| --- | --- | --- | --- | --- |
| A — thẻ ảnh vuông một cột (wishlist-3) | figures/loi-a-danh-sach-360.png | Ảnh lớn ngay khi mở, khách lướt ảnh như xem bài đăng | Một màn điện thoại thấy khoảng một căn rưỡi; bốn căn phải cuộn | x |
| B — thẻ ngang ảnh trái (ListingCard của kho) | figures/loi-b-danh-sach-360.png | Thấy bốn căn trên một màn, đọc giá và thông số nhanh | Ảnh 96 px, khách khó thấy căn trông thế nào trước khi chạm | |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| ShareList | reui | tools/reui_catalog «product card list photo price mobile» | wishlist-3 | | chọn khối |
| Badge | trong-kho | | | | |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| wishlist-3 | ảnh vuông và huy hiệu trạng thái | lấy | khách thấy căn trước, căn không còn bán mang huy hiệu |
| wishlist-3 | dòng phụ, tên, giá | lấy | nơi (toà · dự án), loại hình và phòng ngủ, giá khi còn bán |
| wishlist-3 | thanh thẻ lọc theo tín hiệu | bỏ | link có tối đa 30 căn người gửi đã chọn; khách không cần lọc |
| wishlist-3 | nút chuyển vào giỏ, nút báo khi có hàng | bỏ | không có giỏ; «Quan tâm» ngoài vòng |
| wishlist-3 | nút gỡ khỏi danh sách | bỏ | khách không sửa được link |

## Màn share-page-unit

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md | `product-detail-5` ảnh lớn, thông số, hộp giá và nút chính | ảnh lớn có số thứ tự và dải ảnh nhỏ, thông số công khai, giá | hộp mua, đánh giá, băng chuyền, nút chính | không có mua bán trên trang; nút chính duy nhất của Quỹ hàng là «Quan tâm», ngoài vòng |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| trang-khach | họ mới | Cùng họ với share-page: trang thật thứ hai của link, khách lùi về danh sách bằng nút lùi của máy |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | product-detail-5 | figures/ung-vien-product-detail-5.png | x |
| màn | product-grid-4 | figures/ung-vien-product-grid-4.png | |

Kho đã có `PhotoHead` lấy từ `product-detail-5` cho ảnh đầu hồ sơ căn (hàng 15): trang một căn dùng lại khuôn ấy, mở rộng
cho ảnh gọi theo vị trí thay vì mã ảnh (một nhu cầu, một lời giải).

### Hướng

| Hướng | Ảnh | Động cơ | Đánh đổi | Chọn |
| --- | --- | --- | --- | --- |
| Ảnh lớn và dải ảnh nhỏ (product-detail-5) | figures/chi-tiet-dai-anh-360.png | Giá và thông số ở ngay dưới ảnh đầu, khách không phải cuộn qua mọi ảnh | Muốn xem ảnh khác phải chạm ảnh nhỏ | x |
| Mọi ảnh xếp dọc rộng hết màn | figures/chi-tiet-anh-doc-360.png | Lướt xem hết ảnh bằng một ngón như album | Giá và thông số nằm dưới mọi ảnh, căn năm ảnh phải cuộn năm màn mới tới | |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| PhotoHead | trong-kho | | | | |
| Badge | trong-kho | | | | |
