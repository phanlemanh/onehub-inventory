# Chứng minh màn — khuon-tao-moi-va-luat-truong

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Lát VP10-4 thêm trạng thái bản
nháp cho ngăn hồ sơ căn của Bảng hàng (khuôn `design/patterns/ho-so-can.md`), luật trường, và một khối ô có gợi ý. Không
thêm màn. Viết theo đúng thẻ Cổng Phạm vi đang trình; mục đòi từ `implemented` (ma trận trạng thái, khối, vùng) viết khi
dựng.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | «Gõ mã căn là đủ thông tin»: thuộc tính căn tự điền từ danh mục và khoá lại; một căn một hồ sơ, không trang thứ hai | gõ mã căn để có căn, thuộc tính căn hiện thành dòng đọc của phần «Căn»; tạo mới trong cùng ngăn hồ sơ | ruột `solution-crm-4` dựng lại cho bản nháp; hộp «Thêm căn» riêng giữa màn | chủ kho chọn lối A — tạo trong ngăn hồ sơ ở dạng bản nháp (sổ đợt G-2911-108) và nhận luật trường T5 (G-2911-112) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; lát này chỉ thêm trạng thái bản nháp cho ngăn hồ sơ (khuôn `ho-so-can`), không đổi lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |
| ô tìm mã căn | c-autocomplete-8 | evidence/ung-vien/go-tu-do-goi-y-ben-duoi--dang-go--1440.png | |
| ô tìm mã căn | c-combobox-7 | evidence/ung-vien/chon-trong-danh-sach--dang-go--1440.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/sua-tren-o/evidence/reui/`),
như hàng 3h và hàng 12 đã làm. Nhóm «ô tìm mã căn» là câu Hỏi-1 của Cổng Phạm vi này: mỗi ứng viên dựng trên bản bấm được
`/proto/khuon-tao-moi-va-luat-truong` (ngăn hồ sơ thật của Bảng hàng, cùng dữ liệu mẫu, cùng lúc), ảnh cả khung nhìn
1440×900 và 360×780, hai lúc «đang gõ» và «không có mã — Có phải căn này?»; bộ đủ tám ảnh ở `evidence/ung-vien/`. Cột Chọn
điền theo lời chủ kho.
