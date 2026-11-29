# Chứng minh màn — lich-su-muc-thue-phi

Hàng 19b thêm khung chỉ đọc «Các mức đã áp» dưới khung các khoản ở phần Thuế phí của màn «Tuỳ chỉnh của sàn», dựng bằng
khối chung `FramedList` của họ danh sách khung (hàng 9c), và một dòng «Về tay … · theo mức từ <ngày>» ở phần 3 của hồ sơ
căn trên Bảng hàng, ngay dưới phần tóm tắt giá, không có nút (khuôn hồ sơ căn chủ kho duyệt 29/11). Không thêm màn. Ảnh
bản mẫu ở `cong/`, trang cổng `cong-pham-vi.html`; các mục của bản dựng (Khối, Vùng, Ma trận trạng thái, ảnh) điền trước
lượt chấm.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | mỗi giá bao phí mang kèm định nghĩa bao phí của sàn lúc tính; đổi tỉ lệ chỉ áp cho lần tính mới (bảng `listing_price_fee_basis`, migration 050) | Về tay của giá đã đặt không đổi khi đổi mức; giá đặt sau tính theo mức mới | chép mức vào từng giá | Inventory giữ các mức có thời hạn ở company-config và lúc đặt giá trên tin, để hai mô-đun nói chuyện qua cửa công khai (Hỏi-2 đã ký: giữ mức, không giữ con số) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này thêm một dòng phụ trong hồ sơ căn, không đổi khuôn của lưới |

### Ứng viên ReUI

Không chọn khối nào: dòng Về tay là một dòng chữ trong khe phần 3 của khuôn hồ sơ căn, cột Về tay giữ cột có kiểu của lưới
trong kho (`DataRegion`), như hàng 19.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-5 | evidence/reui/data-grid-columns-5.png | |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |

## Màn company-layer

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/cai-dat-san.md | định nghĩa bao phí của sàn chụp vào từng giá lúc tính, không có danh sách mức cũ | mức cũ được giữ, không sửa, không xoá | chụp định nghĩa vào từng giá | câu giao của hàng đòi mức cũ được giữ cùng khoảng thời gian nó áp; khung «Các mức đã áp» cho Quản trị sàn và ba vai đọc thấy danh sách ấy |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | theo mẫu | màn đứng trong họ Lưới, màn mẫu là inventory (`design/patterns/luoi.md`); khung mới dựng bằng `FramedList` của họ danh sách khung, cùng dáng khung các khoản ngay trên (bản đồ khuôn, `design/patterns/danh-sach-khung.md`) |

### Ứng viên ReUI

Ở Cổng Phạm vi máy chọn danh sách khung (khối trong kho), chủ kho giữ khi ký 29/11; lối kia là dòng thời gian ReUI. Không
chọn ứng viên ReUI nào.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | c-timeline-6 | evidence/reui/c-timeline-6.png | |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | |
