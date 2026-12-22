# Chứng minh màn — nap-tep-trang-thai-da-giao-dich

Hai màn: `nhap-tep`, nơi đổi hai câu hỏi, và `inventory`, nơi lịch sử của căn có thêm một dòng chữ. Không màn nào đổi khuôn.

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn năm bước và bước Giá trị và mã | ô gõ ở nhóm «Đã bán», câu mỗi dòng của Ngừng hẳn | hàng này chỉ đổi cách trả lời hai loại câu hỏi |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn này là màn mẫu của họ Luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md` ghi `Màn: nhap-tep`) |

### Ứng viên ReUI

Không chọn lại khối màn: khung vẫn là khối chủ kho chọn ở hàng 11. Hai ảnh là hai bản đã so ở hàng ấy.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png | |

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | lịch sử của căn ở cuối hồ sơ | trọn danh sách việc, thứ tự và chữ | không bỏ gì | dòng tạo lần chào có thêm chữ trạng thái của tệp |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng này không đổi khuôn, chỉ thêm một dòng chữ trong hồ sơ |

### Ứng viên ReUI

Không thêm khối nào ở màn này. Hai ảnh là hai bản đã so ở hàng DT-6 cho khối gợi ý của cùng màn.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/reui/autocomplete.png | x |
| màn | c-combobox-6 | evidence/reui/c-combobox-6.png | |
