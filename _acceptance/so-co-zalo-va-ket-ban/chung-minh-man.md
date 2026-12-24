# Chứng minh màn — so-co-zalo-va-ket-ban

Hàng ZL-4 thêm một khối «người Zalo» ngay dưới số điện thoại, ở hồ sơ căn và hồ sơ liên hệ, và một cột «Zalo» cùng một mục «…» ở bảng
Liên hệ. Không thêm màn, phần, ngăn hay hộp thoại. Màn Hộp thư (của ZL-2) chưa có trong sổ màn; khi ZL-2 vào bản chính thì tệp này
thêm mục của màn ấy trước khi viết mã.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | số chủ nhà là tài sản của đầu chủ | số chỉ đầu chủ giữ căn và trưởng nhóm thấy, nên cũng chỉ họ tìm trên Zalo và mời | không có khối Zalo nào ở Quỹ hàng để giữ | quyền đưa số ra Zalo không rộng hơn quyền xem số |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng ZL-4 chỉ thêm vào một phần của hồ sơ căn trong ngăn của màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4, ảnh chép từ `_acceptance/so-chu-nha/evidence/reui/`.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Item | trong-kho | | | | khối «người Zalo» ngay sau khi tìm: ảnh, tên trên Zalo, quan hệ, một nút |
| Avatar | trong-kho | | | | ảnh trên Zalo, không có ảnh thì chữ đầu tên |
| InputGroup | trong-kho | | | | ô lời chào, cùng dáng ô viết của Hộp thư: số đếm bên trái, «Thôi» và «Gửi lời mời» bên phải |
| RecordField | trong-kho | | | | ô số của chủ nhà đang ghi |
| RowActions | trong-kho | | | | «Tìm trên Zalo» trong «…» của dòng chủ nhà |
| Button | trong-kho | | | | «Tìm trên Zalo», «Kết bạn» |

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | thói quen «gọi mà quên hỏi thì phải kết bạn Zalo hỏi lại chủ nhà»; số che, «Hiện số» mỗi lần là một dấu | tìm trên Zalo không mở số ra màn mà vẫn để lại dấu «đã xem số»; mời từ đúng chỗ có số | ra ứng dụng Zalo gõ lại số | người của sàn mời ngay ở chỗ đang xem số, và cả sàn biết ai đã mời |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ đã theo mẫu Lưới từ hàng 13a (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng ZL-4 thêm một cột chọn, một mục vào «…» và một khối trong hồ sơ, không đổi bố cục |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | cột «Zalo» là cột chọn có nhãn riêng từng giá trị, lọc như cột «Loại liên hệ» |
| RowActions | trong-kho | | | | «Tìm trên Zalo» đứng sau «Sửa», trước việc xoá |
| Item | trong-kho | | | | cùng khối «người Zalo» của Bảng hàng |
| Avatar | trong-kho | | | | như trên |
| InputGroup | trong-kho | | | | cùng ô lời chào |
| Button | trong-kho | | | | «Tìm trên Zalo» cạnh «Hiện số», «Kết bạn» trong khối |
