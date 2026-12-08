# Chứng minh màn — cot-thu-hai-chi-noi-chon

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng IA-3 dời hai lối lọc
của Bảng hàng ra khỏi cột thứ hai: trạng thái lên dải thẻ trên bảng, góc nhìn đã lưu vào nút «Góc nhìn» trên thanh công
cụ; nút gập cột thứ hai làm như mẫu Verve. Không thêm màn. Ma trận trạng thái, bảng Khối điền trước lượt chấm (từ
`implemented`).

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | Sheet chia mỗi khu một tab và lọc bằng cột; tab Sheet theo khu thành góc nhìn lưu | khu là chỗ đi (cột thứ hai); lọc theo cột (ô lọc Trạng thái) | tab theo khu thành mục cột | lối B chủ kho chọn: cột chỉ nơi chốn, góc nhìn lên thanh công cụ |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng IA-3 đổi chỗ hai lối lọc trong cùng màn, dải thẻ và nút «Góc nhìn» ghép từ `Button`, `DropdownMenu` của bộ kit |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | ../sua-tren-o/evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | ../sua-tren-o/evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | ../sua-tren-o/evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại: ba ứng viên và lựa chọn là của hàng 4; hàng IA-3 không đổi khung của màn. Dải thẻ trạng thái ở bậc
`trong-kho` (`Button` của bộ kit, `aria-pressed`); đã tra `c-toggle-group-5` (Filter Control) và `data-grid-filtering-2`
(status tabs) trong danh mục ReUI ghim 2026-11-11 để so dáng — không xuống bậc vì nút của kho làm được việc (quyết định
0023).
