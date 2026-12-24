# Chứng minh màn — man-ket-neu-dong-bi-bo

Hai màn đều là màn mẫu của họ mình. Hàng này thêm một khối chữ vào bước 5 của Nạp tệp và một trạng thái kết quả cho hộp dán của Bảng hàng;
không thêm màn, không đổi khung. Ma trận trạng thái và bảng khối viết khi dựng (S3).

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | bước tóm tắt cuối luồng năm bước; mỗi dòng thành một việc hoặc bị bỏ kèm lý do | nêu dòng bị bỏ kèm lý do ngay sau khi ghi | «tin bổ sung cho căn người khác» | MVP chưa có việc ấy; hàng này chỉ nói ra, không đổi dòng nào được ghi |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn này là màn mẫu của họ Luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md` ghi `Màn: nhap-tep`); hàng này không đổi khung |

### Ứng viên ReUI

Khung màn không chọn lại: khối solution-crm-6, chủ kho chọn 17/11. Hàng này không thêm khối ReUI nào.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png | |

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/sua-tren-o-va-dan-excel.md | B5 dán một vùng từ Excel (Quỹ hàng chưa dựng) | hộp xem trước dán của hàng 12b | không bỏ gì thêm | hàng này chỉ thêm trạng thái kết quả khi có dòng bị bỏ |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này không đổi lưới, chỉ đổi hộp dán đứng trên lưới |

### Ứng viên ReUI

Không chọn lại khối của màn: ứng viên và lựa chọn là của hàng 4, như hàng 12b đã làm.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
