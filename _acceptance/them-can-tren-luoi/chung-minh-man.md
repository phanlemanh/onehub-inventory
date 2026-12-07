# Chứng minh màn — them-can-tren-luoi

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng 12b thêm một dòng trống
cuối lưới (khe dưới mọi nhóm toà của `DataRegion`) và một hộp xem trước dán thêm căn ghép từ bước xem trước của Nạp tệp.
Không thêm màn. Viết theo thẻ Cổng Phạm vi chủ kho đã duyệt (sổ quyết định -34); mục đòi từ `implemented` (ma trận
trạng thái, khối, vùng) viết khi dựng.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/sua-tren-o-va-dan-excel.md | B5 dán một vùng từ Excel (Quỹ hàng chưa dựng); bàn phím như Sheet | dán khối qua bước xem trước; Enter ở ô mã, mũi tên, Esc như Sheet | dán tràn dưới đáy thành căn mới; sửa giá trị ngay trên bước xem trước | hàng 5 giữ phần tràn chỉ đếm (Hỏi-2); dán thêm căn đi đúng luật và bước xem trước của Nạp tệp (Hỏi-6), không luật mới |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | V2 thêm căn bằng gõ mã căn | gõ mã căn để thêm một căn, gợi ý từ danh mục | ghi vào danh mục chung; hàng mới lên thẳng Đang bán | dòng trống dùng lại cửa thêm và ô tìm mã của hàng 12; căn mới bắt đầu ở «Chưa đủ để rao» như hàng 12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng 12b thêm một dòng cuối lưới và một hộp xem trước, không đổi bố cục lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/them-can/evidence/reui/`, gốc
`_acceptance/sua-tren-o/evidence/reui/`), như hàng 12 đã làm. Dòng trống là một dòng của lưới; hộp xem trước dán thêm căn
ghép phần xem trước có sẵn của Nạp tệp trong một hộp thoại của kho — nhóm ứng viên cho các khối ấy viết khi dựng.
