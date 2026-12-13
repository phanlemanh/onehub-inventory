# Chứng minh màn — sua-go-xoa-du-lieu

Hàng 18b không thêm màn: thêm mục «Xoá tên và số» vào «…» của lưới Liên hệ, mục «Xoá căn» vào «…» đầu hồ sơ căn, mục «Sửa»
vào «…» của chủ nhà, và ba hộp. Phần dưới là phần đòi từ khi hợp đồng `approved`. Ảnh cạnh màn mẫu, mặt so, ma trận trạng
thái và bảng Khối đầy đủ điền ở S3, trước lượt chấm.

## Màn contacts

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | mục N9 của phạm vi MVP đợt 1: sửa liên hệ, gỡ căn tạo nhầm, xoá dữ liệu cá nhân theo yêu cầu | xoá dữ liệu cá nhân theo yêu cầu từ lưới Liên hệ, hỏi trước, không hoàn tác | sổ nhận yêu cầu, nhắc hạn, xuất dữ liệu cho người yêu cầu | Hỏi-3 và Hỏi-11 của Cổng Phạm vi để các việc ấy sang hàng sau; xoá đi qua «…» có sẵn của lưới (sổ d-20261213T203423Z-3) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn Liên hệ đã theo mẫu Lưới từ hàng 13a (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng này chỉ thêm một mục vào «…» và một hộp, không đổi bố cục |

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | việc của cả căn nằm ở đầu hồ sơ căn; chủ nhà là liên hệ gắn với căn | «Xoá căn» là mục cuối, chữ đỏ của «…» đầu hồ sơ (khe `record-more`); sửa tên, số chủ nhà ngay ở phần Chủ nhà | nút xoá đứng riêng trên đầu hồ sơ; trang sửa chủ nhà riêng | khuôn hồ sơ căn (`design/patterns/ho-so-can.md`) đặt việc của cả bản ghi vào «…»; sửa chủ nhà dùng lại lệnh sửa liên hệ của hàng 13a (Hỏi-6) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng 18b thêm mục và hộp vào khuôn hồ sơ căn, không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/ghi-cuoc-goi/evidence/reui/`).
Hộp xoá và hộp sửa ghép từ thành phần của kho (`FormDialog`, `RowActions`, ô form của hàng 13a).
