# Chứng minh màn — bang-hang-mot-dong-cong-cu

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | Sheet lọc bằng cột: mỗi cột một ô lọc, trạng thái là một cột như mọi cột | lọc trạng thái là bộ lọc của cột Trạng thái — nút trên dòng công cụ và ô lọc cột là cùng một bộ lọc | dải sáu nút trạng thái riêng nằm trên một dòng của nó | chủ kho 16/12 17:02 «Gọn một nút, và như trong ảnh thì tôi cảm giác thiếu border, bổ sung border như cạnh dưới»; Cổng Phạm vi ký 19/12 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng BH-4 chỉ gom dòng công cụ trên lưới thành một dòng, vùng lưới giữ nguyên khuôn |

### Ứng viên ReUI

Ba khối Lưới của ReUI soi ở bước thiết kế (ảnh chép từ hồ sơ `thue-phi` và `bang-hang-ban-doc`). `data-grid-columns-4`
cùng hình với bản thử (lọc trái, cách xem phải) nhưng hàng dựng bằng thành phần đã có trong kho (menu thả, nhóm nút),
nên không chọn khối nào để cài. `data-grid-filtering-2` là kiểu dải thẻ trạng thái có số mà chủ kho bỏ ngày 16/12.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |
| màn | data-grid-filtering-2 | evidence/reui/data-grid-filtering-2.png | |
| màn | data-grid-base-6 | evidence/reui/data-grid-base-6.png | |

Nút «Hiển thị» gom hai nút «Nhóm theo Toà» và «Cột» vào một menu. Ba ứng viên dưới là các lưới ReUI có menu cột hay
menu cách xem; không khối nào gom nhóm dòng và ẩn hiện cột trong một menu ô tích giữ mở, nên khối dựng tay từ menu thả
và nhóm nút đã có trong kho (ảnh dùng lại từ nhóm màn ở trên).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| DisplayMenu | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |
| DisplayMenu | data-grid-base-6 | evidence/reui/data-grid-base-6.png | |
| DisplayMenu | data-grid-filtering-2 | evidence/reui/data-grid-filtering-2.png | |

### Ma trận trạng thái

Hàng BH-4 chỉ gom dòng công cụ trên lưới thành một dòng; vùng lưới giữ mọi trạng thái của màn mẫu
(`_acceptance/bang-hang-ban-doc/`). Dưới đây là trạng thái của nút trạng thái và menu «Hiển thị», đo bằng bài của hàng.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai, khung chờ cùng bố cục); địa chỉ `status=` đọc ở máy chủ nên nút ghi đúng trạng thái từ lần vẽ đầu (AC-4) |
| Trống | đạt | tests/e2e/screens/screens.spec.ts (công thức trong); tests/status-menu.test.tsx (trạng thái không có căn vẫn đứng trong danh sách, số 0) |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức tim-khong-ra, «Xoá lọc» bỏ cả trạng thái); tests/status-menu.test.tsx (số căn đếm dưới các ô lọc khác) |
| Lỗi | không áp | Nút và menu không đọc gì riêng: lỗi là của vùng lưới (màn mẫu) |
| Một phần hỏng | đạt | tests/status-menu.test.tsx (số căn đếm trên chính các dòng lưới vẽ, nên khớp số ở chân lưới khi một phần hỏng) |
| Chữ dài | đạt | tests/status-menu.test.tsx (nút ghi «Nhiều trạng thái» khi tích từ hai, tên đọc được mang trọn trạng thái) |
| Không đủ quyền | không áp | Lọc và cách xem không theo quyền: vai nào xem được Bảng hàng thì dùng được cả hai |
| Xung đột khi lưu | không áp | Không lưu gì: lọc nằm trên địa chỉ, cách xem nằm trên máy |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng |
| Mất mạng khi lưu | không áp | Không lưu gì |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | dòng công cụ một dòng khi màn đưa `toolbarFilter`: lọc bên trái, góc nhìn và «Hiển thị» chung một nhóm bên phải, rồi «Toàn màn hình»; viền trên của lưới |
| DisplayMenu | ve-tay | data grid column visibility view options menu | data-grid-columns-4 | khối ReUI có menu cột riêng, không gom nhóm dòng; lưới của kho là DataRegion nên menu dựng từ DropdownMenu và ButtonGroup đã có | menu ô tích giữ mở: «Nhóm theo Toà» trước, rồi «Hiện cột» |
| TouchTarget | trong-kho | | | | vùng chạm 44 px quanh nút trạng thái trên điện thoại |
| ButtonGroup | trong-kho | | | | «Góc nhìn», «Thêm góc nhìn», «Hiển thị» chung một viền |
| DropdownMenu | trong-kho | | | | danh sách trạng thái (một lựa chọn, có số) và menu «Hiển thị» (ô tích) |
