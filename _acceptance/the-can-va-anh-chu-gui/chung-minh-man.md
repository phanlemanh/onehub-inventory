# Chứng minh màn — the-can-va-anh-chu-gui

Màn `inbox` và họ Hộp thư sinh ra ở ZL-2, chưa có trên bản chính. Sau khi hồ sơ được duyệt, lưới chứng minh màn đỏ bốn dòng ở `inbox` trên nhánh này cho tới khi ZL-2 vào bản chính và nhánh lấy bản chính về; phần `contacts` đã xanh. Hàng này thêm hai việc vào màn ấy, không đổi dáng, và thêm phần ảnh vào hộp xoá dữ liệu cá nhân ở màn Liên hệ.

## Màn inbox

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| chưa có trang — Quỹ hàng không có hộp thư Zalo | không có | không có gì để giữ | không có gì để bỏ | Hộp thư Zalo là việc mới của kho này (đợt zalo-1) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| inbox | màn mẫu mới | Chính màn mẫu của họ, chủ kho nhận ở ZL-2 ngày 24/12; hàng này chỉ thêm phần trong cuộc trò chuyện |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Message | trong-kho | | | | |
| Bubble | trong-kho | | | | |
| InputGroup | trong-kho | | | | |
| DropdownMenu | trong-kho | | | | |
| Dialog | trong-kho | | | | |
| Button | trong-kho | | | | |
| Skeleton | trong-kho | | | | |

Lưới ảnh trong tin và thẻ trên ô viết ghép từ các khối trên. Khi dựng mà tách thành khối riêng trong `src/components` thì phải tra ReUI và thêm dòng.

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | mục N9 của phạm vi MVP đợt 1: xoá dữ liệu cá nhân theo yêu cầu | hộp xoá sẵn có, bấm một lần, không hoàn tác | sổ nhận yêu cầu, đếm hạn ngày | Chỉ thêm phần nói ảnh nào mất, ảnh nào ở lại; việc còn lại như các hàng 18b, 18e, 18f đã chốt |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ đã theo mẫu Lưới từ hàng 13a; hàng này chỉ thêm một phần trong hộp xoá, không đổi bố cục |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FormDialog | trong-kho | | | | hộp xoá sẵn có, thêm phần ảnh phía trên ngày nhận yêu cầu |
| Button | trong-kho | | | | |
