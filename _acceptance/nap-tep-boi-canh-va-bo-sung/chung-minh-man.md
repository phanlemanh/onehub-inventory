# Chứng minh màn — nap-tep-boi-canh-va-bo-sung

Hai màn: `nhap-tep`, nơi có hai khối mới, và `inventory`, nơi hồ sơ căn nói thêm nguồn. Không màn nào đổi khuôn.

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn năm bước, bảng ghép cột bốn cột, dòng vàng «Cần người» | không bỏ gì | hai khối mới nằm trong bước Chọn tệp và bước Ghép cột, cùng dạng dòng với bảng ghép |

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
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới thay Google Sheet, đi từ Dự án tới Phân khu, Toà, Tầng | dự án và phân khu là cột của lưới, lọc được | không bỏ gì | căn nạp từ tệp nay có dự án và phân khu nên vào đúng chỗ trên cây; hồ sơ nói thêm nguồn |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng này không đổi khuôn, chỉ thêm chữ nguồn trong hồ sơ |

### Ứng viên ReUI

Không thêm khối nào ở màn này. Hai ảnh là hai bản đã so cho ô Dự án, khối duy nhất của màn mà hàng này dùng lại ở Nạp tệp.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/reui/autocomplete.png | x |
| màn | c-combobox-6 | evidence/reui/c-combobox-6.png | |
