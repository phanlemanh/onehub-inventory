# Chứng minh màn — the-loai-hinh-bang-hang

Hàng BHH2 không thêm màn: thêm phần chọn loại hình vào đầu dòng công cụ của Bảng hàng, và bớt cột theo loại đang chọn.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | `data-grid-editing-6`; lọc và nhóm theo loại hình ở cột; bộ cột suy từ các dòng đang lọc, không có thẻ (hồ sơ `bang-hang-theo-loai-hinh` của Quỹ hàng) | cột loại hình không dùng thì không hiện, đọc từ một bảng khai trường; loại hình là ô lọc của cột | suy bộ cột từ các dòng đang lọc | Quỹ hàng đã phải vá vì lọc ra rỗng thì cột nhảy. Ở đây bộ cột theo thẻ đang chọn, nên thẻ không có căn nào vẫn giữ đúng cột |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng này thêm một lọc nhanh, không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-advanced-3 | evidence/reui/data-grid-advanced-3.png | |
| màn | data-grid-filtering-2 | evidence/reui/data-grid-filtering-2.png | |

Không chọn lại khối của màn: `data-grid-editing-6` là lựa chọn của hàng 4. Hai ứng viên kia để xem cách đặt thẻ: `data-grid-advanced-3` là
khối trong ảnh chủ kho gửi 25/12, `data-grid-filtering-2` cùng dáng. Cả hai có thẻ kèm số trên một dòng riêng phía trên dòng công cụ; Bảng
hàng lấy ý thẻ kèm số, đặt cùng dòng, vì «đúng một dòng» đã ký ở hàng BH-4.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Tabs | trong-kho | | | | bốn thẻ khi đủ chỗ, giữ nguyên hình của kho |
| DropdownMenu | trong-kho | | | | dạng một nút khi hẹp và trên điện thoại, cùng hình với nút trạng thái |
| DataRegion | trong-kho | | | | hai khai báo tuỳ chọn: phần trái thành vùng đo có tên, và nhiều cột được nói sẵn ngoài dải |
