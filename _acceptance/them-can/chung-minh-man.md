# Chứng minh màn — them-can

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng 12 thêm nút «Thêm căn»
ở đầu Bảng hàng, mở ngăn hồ sơ ở dạng bản nháp (trạng thái do lát chuẩn hoá «Tạo mới» dựng); «Gắn sang căn khác»
là một việc trong «…» ở đầu hồ sơ căn, theo khuôn hồ sơ căn chủ kho duyệt 29/11. Không thêm màn. Viết theo đúng thẻ Cổng
Phạm vi đang trình; mục đòi từ `implemented` (ma trận trạng thái, khối, vùng) viết khi dựng.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | V2 thêm căn bằng gõ mã căn; V3 tạo căn tay khi danh mục chưa có (Quỹ hàng chưa dựng V3) | gõ mã căn để thêm một căn; tạo căn tay khi danh mục chưa có | ghi vào danh mục chung; hàng mới lên thẳng Đang bán | phạm vi MVP đợt 1 giữ V2 và V3; căn tạo tay là căn chờ khớp của sàn, danh mục dùng chung không đổi; lần chào mới bắt đầu ở «Chưa đủ để rao» (AC-1, AC-4 của thẻ) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng 12 thêm một nút ở đầu màn và dùng trạng thái bản nháp của ngăn hồ sơ, không đổi lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/sua-tren-o/evidence/reui/`),
như hàng 3h đã làm. Khung «Thêm căn» là ngăn hồ sơ của kho ở trạng thái bản nháp; khung ấy và ô có gợi ý là phần của
lát chuẩn hoá «Tạo mới», nên hàng 12 không có nhóm ứng viên cho chúng.

Ô có gợi ý cho mã căn và trạng thái bản nháp của ngăn hồ sơ là của lát chuẩn hoá «khuôn Tạo mới và luật trường»
(chủ kho «Nhận» 29/11, LUAT G-2911-112): việc chọn giữa ReUI Autocomplete và Combobox chuyển sang lát ấy, nên hàng 12 không
có nhóm ứng viên cho khối này; hai thành phần ứng viên còn trong bản mẫu tới khi lát ấy chọn.
