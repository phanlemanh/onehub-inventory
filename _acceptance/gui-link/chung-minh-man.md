# Chứng minh màn — gui-link

Hai màn trong hợp đồng theo lối C2 khuyên ở Hỏi-2: `inventory` (Bảng hàng thêm chọn dòng và ngăn «Gửi cho khách») và
`sent`. Mục «Màn send» dưới đây giữ cho lối A — chỉ cần nếu chủ kho chọn A. Tệp này viết theo thẻ Cổng Phạm vi đang trình. Các mục chỉ đòi từ lúc hợp đồng ở trạng thái `implemented`
(Khối của `sent`, Ảnh cạnh màn mẫu, Mặt so, Vùng) sẽ viết khi dựng. Cột «Chọn» của bảng Hướng để trống: chủ kho chọn ở
Hỏi-2 rồi mới điền.

## Màn send

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/gui.md | `wishlist-1` chọn nhiều căn, thanh đáy dính «n căn · Xem trước · Gửi», một lần gửi tối đa 30 căn | danh sách tích chọn từng dòng (căn · giá), thanh đáy dính có số căn và một nút chính, trần 30 căn | «Xem trước» (trang khách là hàng 17), ảnh nhỏ từng dòng, thao tác giỏ hàng của khối gốc | hàng 16 chỉ tạo link và mở bảng chia sẻ; xem trước cần trang khách của hàng 17; ảnh gửi được còn ít ở sàn thật nên dòng chữ đọc nhanh hơn (design doc, mục Ngoài phạm vi) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| rỗng | họ mới | Năm họ của kho không hợp: Lưới và Danh sách khung là màn đọc nhiều dòng, Luồng nhiều bước chỉ dành cho máy tính (design/patterns/luong-nhieu-buoc.md), Hồ sơ căn là ngăn của một căn. Màn Gửi là một lượt chọn rồi bấm, điện thoại trước. Đề xuất một họ mới «Gửi», hỏi chủ kho theo luật `pattern:gui` |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | wishlist-1 | figures/ung-vien-wishlist-1.png | |
| màn | dialog-6 | figures/ung-vien-dialog-6.png | |
| màn | profile-6 | figures/ung-vien-profile-6.png | |

Khuyến nghị `wishlist-1`, đúng khối Quỹ hàng đã chọn. Lấy hàng tích chọn (ô tích · tên · giá) và thanh lệnh đổi theo số
căn đã chọn. Bỏ ảnh nhỏ, huy hiệu kho và các nút giỏ hàng. `dialog-6` là bộ chọn trong hộp thoại, chật trên điện thoại khi
một lần gửi có tới 30 căn. `profile-6` chỉ có thẻ chép link, đáng lấy cho phần «đã có link» nếu chủ kho muốn link hiện thành
ô có nút chép. Chủ kho chọn ở Cổng Phạm vi.

### Hướng

| Hướng | Ảnh | Động cơ | Đánh đổi | Chọn |
| --- | --- | --- | --- | --- |
| A — màn Gửi riêng, vào từ Đã gửi | figures/send-selecting-360.png | Một chỗ làm trọn việc gửi: chọn căn, ghi người nhận, tạo link, bấm gửi; điện thoại một cột, thanh đáy dính | Phải mở Đã gửi rồi «Gửi căn»; chưa gửi thẳng được từ hồ sơ căn hay Bảng hàng | |
| B — nút «Gửi cho khách» trong hồ sơ căn | figures/loi-b-ho-so-can-1440.png | Gửi ngay căn đang xem, một chạm | Mỗi lần chỉ một căn; muốn gửi nhiều căn phải làm nhiều lần, mỗi lần ra một link | |
| C — chọn nhiều dòng trên Bảng hàng, thanh «Gửi cho khách» | figures/loi-c-bang-hang-1440.png | Chọn căn ngay chỗ đang lọc hàng | Bảng hàng chưa có chọn nhiều dòng; chạm vùng của hàng 13a và cách bấm ô của Bảng hàng (chủ kho đã chốt 04/12 «bấm ô là chọn ô») | |
| C2 — chủ kho tả 08/12: ô chọn ở cột #, thanh lệnh «Tạo link gửi khách», ngăn «Gửi cho khách» cạnh Bảng hàng | figures/loi-c2-chuoi-1440.png | Chọn căn ngay chỗ đang lọc hàng, không màn mới, ngăn quen như «Thêm căn» | Thêm khoảng 1–2 ngày; chờ #221 và #235 vào nhánh chính vì cùng sửa lưới, ngăn và Bảng hàng; chọn dòng tắt sẵn, chỉ Bảng hàng bật; bấm ô vẫn là chọn ô | |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| SendScreen | reui | tools/reui_catalog «multi-select list sticky bottom bar» | wishlist-1 | | chọn khối |
| PageHeader | trong-kho | | | | |
| Checkbox | trong-kho | | | | |
| Input | trong-kho | | | | |
| Textarea | trong-kho | | | | |
| Label | trong-kho | | | | |
| Button | trong-kho | | | | |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| wishlist-1 | hàng tích chọn (ô tích · tên · giá) | lấy | đúng việc chọn căn để gửi |
| wishlist-1 | thanh lệnh đổi theo số đã chọn | lấy | thành thanh đáy dính «n căn · Tạo link / Gửi» |
| wishlist-1 | ảnh nhỏ từng dòng | bỏ | dòng chữ đọc nhanh hơn trên điện thoại; ảnh gửi được còn ít |
| wishlist-1 | huy hiệu còn hàng, giảm giá | bỏ | màn chỉ hiện căn đang bán và Sẵn sàng bán, không cần tín hiệu khác |
| wishlist-1 | nút giỏ hàng, xoá, báo khi có hàng | bỏ | không phải việc gửi |
| wishlist-1 | ô «Gửi cho ai» và tin soạn sẵn | thêm | Lần gửi đứng tên người nhận; tin đi kèm link vào bảng chia sẻ |

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới `@reui/data-grid`, khối đích `data-grid-editing-6`; dưới khổ `md` thành thẻ `product-grid-4`; gửi khách là một trong bốn việc trên điện thoại | lưới chung của kho, thẻ căn trên điện thoại, bấm ô là chọn ô (04/12) | chọn nhiều căn ở màn Gửi riêng của Quỹ hàng (`wishlist-1`, docs/tri-thuc/wiki/chu-de/gui.md) | chủ kho chọn lối C2 ngày 08/12: chọn căn ngay trên Bảng hàng nơi đang lọc, thêm ô chọn ở cột # và dải lệnh, không mở màn mới |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (design/patterns/luoi.md ghi `Màn: inventory`), nên lối máy suy là màn mẫu mới; lối C2 thêm chọn dòng tắt sẵn ở lưới chung và một ngăn theo vỏ ngăn hồ sơ (design/patterns/ho-so-can.md), không đổi khuôn lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-virtualization-1 | evidence/ung-vien-data-grid-virtualization-1.png | ✓ |
| màn | data-grid-filtering-3 | evidence/ung-vien-data-grid-filtering-3.png | |
| màn | wishlist-1 | evidence/ung-vien-wishlist-1.png | |

Chọn `data-grid-virtualization-1`: ô chọn ở cột đầu, ô chọn tất cả ở đầu cột, lệnh theo số dòng đã chọn — đúng dải chọn
lối Y đã duyệt ở Hỏi-2. `data-grid-filtering-3` cùng cách chọn nhưng lệnh hàng loạt là đổi chủ và giai đoạn, không hợp việc
gửi. `wishlist-1` là danh sách chọn ở màn riêng — lối A, chủ kho không chọn.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| SendStrip | reui | tools/reui_catalog «data grid row selection bulk action bar» | data-grid-virtualization-1 | | chọn khối |
| RowPickProvider | ve-tay | tools/reui_catalog «data grid row selection bulk action bar» | data-grid-virtualization-1 | khối giữ dấu chọn trong bảng TanStack của riêng nó; lưới của kho là DataRegion, nên dấu chọn đi qua một ngữ cảnh không có hình, do màn quanh lưới nắm | |
| Checkbox | trong-kho | | | | |
| Button | trong-kho | | | | |

## Màn sent

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/gui.md | danh sách lần đã gửi: người nhận, số căn, lượt mở, giờ mở gần nhất | lưới Đã gửi đang có, nút «Gửi căn» ở đầu màn | lượt mở thật và quan tâm (hàng 18) | hàng 16 thay dữ liệu mẫu bằng Lần gửi thật theo phạm vi quyền; số đo mở link là việc của hàng 18 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | Đã gửi đã là màn họ Lưới (design/screens.yaml); hàng 16 đổi nguồn dữ liệu và thêm một nút ở đầu màn, không đổi khuôn lưới |
