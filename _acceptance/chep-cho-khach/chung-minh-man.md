# Chứng minh màn — chep-cho-khach

Hàng 16a chỉ đổi thân và chân của ngăn «Gửi cho khách» trên Bảng hàng (`inventory`); mục «Đã gửi» của trình đơn là của App Shell, màn
`sent` không đổi. Chọn dòng ở cột # (lối C2), dải chọn và vỏ ngăn của hàng 16 giữ nguyên. Ảnh các lối của Cổng Phạm vi ở `figures/`.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/da-gui-va-trang-khach.md | link sống gửi qua Zalo, trang khách `wishlist-3` / `product-detail-5`, mọi chữ và ảnh khách thấy dựng từ một luật ẩn ở lõi | luật ẩn ở lõi; khách riêng không thấy mã căn, chỉ toà và tầng cao hay thấp | link sống, trang khách, lượt mở | quyết định 0078: gửi cho khách chỉ còn chép hoặc Zalo; chữ và ảnh vẫn dựng từ luật ẩn |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (design/patterns/luoi.md ghi `Màn: inventory`); hàng 16a chỉ đổi phần thân ngăn theo vỏ ngăn hồ sơ, không đổi khuôn lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | card-9 | evidence/ung-vien/card-9.png | |
| màn | coupon-2 | evidence/ung-vien/coupon-2.png | |
| màn | profile-6 | evidence/ung-vien/profile-6.png | |

Ba ứng viên cho phần «mỗi căn một dòng có nút chép» trong thân ngăn (tra `node tools/reui_catalog/tra.mjs share copy`,
`copy clipboard text`). `card-9` có các ô thông tin mỗi ô một nút chép — gần lối B nhất. `coupon-2` là lưới mã chép một chạm,
mỗi thẻ một nút. `profile-6` là thẻ chép link — đúng phần hàng này bỏ. Khuyến nghị lấy từ `card-9` hàng chữ + nút chép,
hoặc ghép từ thành phần sẵn trong kho (Button, khung viền) nếu chủ kho thấy khối thừa. Chủ kho chọn ở Cổng Phạm vi.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Button | trong-kho | | | | |
| Textarea | trong-kho | | | | |
| Label | trong-kho | | | | |
