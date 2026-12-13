# Chứng minh màn — khung-luoi-va-ngan-chi-tiet-3

Hàng VP10-3 sửa khung của Bảng hàng (một lớp, không tiêu đề nhìn thấy, số dòng một lần, thanh công cụ, rãnh cuộn ngang và
mép mờ), thẻ điện thoại, cột Căn luôn ghim, nút lưu khi đang lưu, hàng riêng cho hai nút lưu góc nhìn trên điện thoại và
«Các lần chào» trong hồ sơ căn. Không thêm màn, không thêm khối: mọi phần đổi nằm trong khối đã có của kho. Lời chủ kho ở
`design.md`. Ứng viên ReUI đọc bằng `node tools/reui_catalog/tra.mjs` trên danh mục ghim ngày 2026-11-11; ảnh ứng viên của
màn chép từ hồ sơ `chuan-hoa-he-design-3` (gốc ở `sua-tren-o`).

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới data-grid-editing-6 trong một khung, trang không cuộn; điện thoại thành danh sách thẻ product-grid-4 | bảng cuộn trong một khung, trang không cuộn; danh sách thẻ dưới `md` | lớp khung thứ hai, tiêu đề khung nhìn thấy, ô xám lặp mã toà trên thẻ | chủ kho 27/11 «Duyệt cả bốn nhóm» (D1, D2, D4): một lớp khung, không tiêu đề khi màn chỉ một vùng, thẻ bỏ ô xám tới khi có ảnh |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này sửa khung của chính khuôn Lưới, nên đổi ở mọi màn dùng khuôn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |
| SaveViewButtons | c-button-group-39 | evidence/reui/c-button-group-39.png | |
| SaveViewButtons | c-button-group-18 | evidence/reui/c-button-group-18.png | |
| SaveViewButtons | navbar-7 | evidence/reui/navbar-7.png | |

Khối của màn không đổi: data-grid-editing-6 đã chọn ở hồ sơ `sua-tren-o`; hàng này bỏ một lớp khung và đổi chỗ nút trong
khối ấy.

Nhóm `SaveViewButtons`: hai nút lưu góc nhìn làm tay từ 2026-11-13 (459cca22), chưa từng có dòng nhập kho; hàng này nhập
nó dưới hồ sơ của mình vì Cổng Phạm vi của hàng đã duyệt Hỏi-9 trên chính hai nút ấy (giám sát phán 12/12). Ba ứng viên
chụp ngày 2026-12-12 từ trang xem trước công khai của ReUI (cả trang, khổ 1280 × 900), tìm bằng
`node tools/reui_catalog/tra.mjs split button` và `… save view` trên danh mục ghim ngày 2026-11-11. Không chọn ứng viên nào.

### Ma trận trạng thái

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai); khung một lớp đo ở tests/e2e/khung-luoi-3.spec.ts (AC-1) |
| Trống | đạt | tests/e2e/screens/screens.spec.ts (công thức trong) |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức tim-khong-ra) |
| Lỗi | đạt | tests/e2e/screens/screens.spec.ts (công thức loi) |
| Một phần hỏng | đạt | tests/e2e/screens/screens.spec.ts (công thức mot-phan-hong) |
| Chữ dài | đạt | tests/e2e/khung-luoi-3.spec.ts (AC-4: dòng 2 của thẻ cắt «…», danh sách không tràn 320) |
| Không đủ quyền | đạt | tests/e2e/khung-luoi-3.spec.ts (AC-4: ô chọn của thẻ chỉ với vai được tạo lần gửi) |
| Xung đột khi lưu | không áp | Vòng này không đổi luật ghi; nút lưu chỉ đổi chữ và tắt trong lúc ghi |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng |
| Mất mạng khi lưu | đạt | tests/e2e-db/khung-luoi-3.spec.ts (AC-5: lần ghi lỗi thì nút về chữ cũ và bật lại) |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| DataGrid | trong-kho | | | | |
| PhoneList | trong-kho | | | | |
| ListingCard | trong-kho | | | | |
| SaveViewButtons | ve-tay | `tra.mjs split button`, `save view`, `saved view`, `save button`, `button group` | c-button-group-39 | Nút tách gộp «Lưu» và «Lưu thành mới» vào một nút có trình đơn mũi tên (c-button-group-39, navbar-7) hay một dải nút kiểu git (c-button-group-18); góc nhìn đã đổi cần HAI nút cùng hiện chữ — ghi đè và lưu thành mới — trên hàng riêng ở điện thoại, mỗi nút 44 px, mỗi nút đứng sau dòng bảng quyền của nó và đổi chữ khi đang ghi (Hỏi-9, luật (e)); giấu một lựa chọn sau trình đơn là đúng chỗ Hỏi-9 sửa | |
| Button | trong-kho | | | | |
| Tooltip | trong-kho | | | | |
| Checkbox | trong-kho | | | | |
