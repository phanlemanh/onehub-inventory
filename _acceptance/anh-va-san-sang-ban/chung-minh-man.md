# Chứng minh màn — anh-va-san-sang-ban

Hàng 15 có một màn trong `screens:`: `inventory` (Bảng hàng, họ Lưới, màn mẫu của họ). Hàng này không đổi khuôn lưới:
nó điền ba khe đã chừa của khuôn hồ sơ căn trong ngăn của Bảng hàng (ảnh đầu hồ sơ, phần «Hình ảnh», nhãn và nút ở đầu
phần 4). Ma trận trạng thái đo phần «Hình ảnh» (phần 7) và nhãn ở phần 4; phần còn lại của Bảng hàng giữ căn cứ của các
hàng trước.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | ảnh ba ngăn của hồ sơ căn (ADR-0014) và Sẵn sàng bán một chạm (luật 17) | hai ngăn Gửi được và Nội bộ, kho ảnh riêng tư, một luật Sẵn sàng bán liệt đúng điều thiếu | ngăn «Tự có từ mã» (danh mục chưa mang ảnh), link ký 60 giây, nút mang chữ «Sẵn sàng bán» | chủ kho duyệt Cổng Phạm vi 05/12: đọc byte qua máy chủ kèm `no-store`; «Sẵn sàng bán» là nhãn, nút là «Đưa lên Đang bán» (Hỏi-9) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này chỉ điền ba khe của hồ sơ căn trong ngăn, không đổi khuôn lưới |

### Ứng viên ReUI

Ảnh đầu hồ sơ ở khổ 360 trên trang mẫu khuôn hồ sơ. Chủ kho chọn lối A ở Cổng Phạm vi (Hỏi-1, «Duyệt» 05/12).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | product-detail-5 | evidence/reui-dau-a-360.png | x |
| màn | c-carousel-10 | evidence/reui-dau-b-360.png | |
| màn | c-attachment-3 | evidence/reui-dau-c-360.png | |
| product-detail-5 | product-detail-5 | evidence/reui-dau-a-360.png | x |
| product-detail-5 | c-carousel-10 | evidence/reui-dau-b-360.png | |
| product-detail-5 | c-attachment-3 | evidence/reui-dau-c-360.png | |
| c-sortable-7 | c-sortable-7 | evidence/reui-luoi-c-sortable-7.png | x |
| c-sortable-7 | c-file-upload-8 | evidence/reui-luoi-c-file-upload-8.png | |
| c-sortable-7 | c-attachment-3 | evidence/reui-luoi-c-attachment-3.png | |

### Ma trận trạng thái

Đo trên phần «Hình ảnh» của hồ sơ căn và nhãn «Sẵn sàng bán» ở phần 4.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/anh-can.spec.ts (states: ba ô chờ khi danh sách trả sau 1,5 giây) |
| Trống | đạt | tests/e2e/anh-can.spec.ts (E11: «Chưa có ảnh gửi được cho khách», dòng mời, gợi ý kéo thả trên máy tính) |
| Không có dòng nào khớp | không áp | Phần «Hình ảnh» không có ô lọc hay ô tìm |
| Lỗi | đạt | tests/e2e-db/anh-can.spec.ts (states: máy chủ trả 500 thì câu «Chưa tải được ảnh» và «Thử lại») |
| Một phần hỏng | đạt | tests/e2e-db/anh-can.spec.ts (E2: ảnh hỏng thành ô đỏ «Thử lại», «Bỏ», hai ảnh kia vào); tests/e2e/anh-can.spec.ts (E2 tệp HEIC) |
| Chữ dài | đạt | tests/e2e-db/anh-can.spec.ts (states: tên tệp dài một dòng trong ô chờ) |
| Không đủ quyền | đạt | tests/e2e-db/anh-can-quyen.spec.ts (E7: năm vai, màn, cửa ghi và SQL); tests/e2e/anh-can.spec.ts (E11: ngăn Nội bộ khoá) |
| Xung đột khi lưu | đạt | tests/e2e-db/san-sang-ban.spec.ts (E10: dữ liệu đổi ở phiên khác, «Chưa lên Đang bán được» kèm điều thiếu; Review Focus 5: người giữ căn đổi khi hồ sơ đang mở) |
| Phiên hết hạn | không áp | Của khung (App Shell), không của phần |
| Mất mạng khi lưu | đạt | tests/e2e-db/anh-can.spec.ts (E2: cắt mạng giữa lúc tải, ô đỏ «Thử lại», không dòng hay byte nào được lưu) |
| Link hết hạn | không áp | Trạng thái của trang khách; hồ sơ căn là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| product-detail-5 | reui | ảnh đầu hồ sơ (`product detail gallery`, `image carousel`, `image strip`) | c-carousel-10 | băng chuyền giấu ảnh kế sau mũi tên, không có số «1/8» và dải ảnh nhỏ để chọn; chủ kho chọn lối A (Hỏi-1) | ghép từ thành phần |
| c-sortable-7 | reui | lưới ảnh (`sortable image grid`, `image upload`, `attachment`) | c-file-upload-8 | khung tải lên riêng của nó trái luật một họ khung trong hồ sơ; vùng thả ghép từ thành phần sẵn có | ghép từ thành phần |
| Tabs | trong-kho | | | | |
| DropdownMenu | trong-kho | | | | |
| Button | trong-kho | | | | |
| Progress | trong-kho | | | | |
| Badge | trong-kho | | | | |
| TouchTarget | trong-kho | | | | |
| Input | trong-kho | | | | |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| product-detail-5 | ảnh lớn có số thứ tự ở góc | lấy | ảnh bìa thấy ngay ở đầu hồ sơ, «1/8» nói còn bao nhiêu ảnh |
| product-detail-5 | dải ảnh nhỏ dưới ảnh lớn | lấy | bấm ảnh nhỏ đổi ảnh lớn; điện thoại vuốt ngang dải |
| product-detail-5 | tên, giá, nút mua, chọn biến thể | bỏ | đầu hồ sơ và phần tóm tắt của khung đã giữ mã căn, giá, trạng thái |
| product-detail-5 | mô tả và thông số dưới ảnh | bỏ | các phần của hồ sơ căn giữ thông tin; hàng này chỉ điền khe ảnh |
| product-detail-5 | ảnh chạm hai mép trên điện thoại | thêm | luật khổ của E4: dưới 768 px ảnh rộng bằng hồ sơ, từ 768 px trong lề |
| c-sortable-7 | lưới ảnh vuông ba cột | lấy | thấy cả ngăn một lần, ảnh bìa đứng đầu |
| c-sortable-7 | khung bao quanh lưới (Frame) | bỏ | phần của hồ sơ đã có đầu phần chung; một họ khung trong hồ sơ |
| c-sortable-7 | kéo để xếp | bỏ | ảnh xếp theo lúc vào ngăn, bìa đứng đầu (thiết kế, mục lưới ảnh) |
| c-sortable-7 | nhãn «Bìa» và «…» trên mỗi ảnh | thêm | đổi bìa, chuyển ngăn, xoá ảnh trong «…»; «Bìa» và «…» ở hai góc, không chồng nhau |
| c-sortable-7 | ô chờ và ô đỏ sau các ảnh | thêm | thấy từng ảnh đang tải và ảnh hỏng, mỗi ảnh hỏng có «Thử lại» và «Bỏ» |
