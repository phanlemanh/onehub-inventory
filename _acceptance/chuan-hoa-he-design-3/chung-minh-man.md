# Chứng minh màn — chuan-hoa-he-design-3

Hàng VP11-3 thêm cho Bảng hàng dải «Đang lọc» bằng lời thường, dấu ở tiêu đề cột đang lọc, «Xoá tất cả», lọc vào đường
dẫn và câu không có kết quả nêu bộ lọc. Không thêm màn. Một khối mới: `FilterStrip` (dải chip bộ lọc đang bật), ghép từ
`Badge` và `Button` của bộ kit theo ảnh chủ kho đã duyệt ngày 28/11
(`_acceptance/chuan-hoa-he-design/cong-pham-vi/loc-dt-360-light-sau.jpg`). Ứng viên ReUI đọc bằng
`node tools/reui_catalog/tra.mjs` trên danh mục ghim ngày 2026-11-11; ảnh ứng viên của màn chép từ hồ sơ `sua-tren-o`.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới data-grid-editing-6; mỗi cột một ô lọc đúng kiểu, cộng dồn, có «Xoá lọc»; điện thoại có ngăn lọc filter-sidebar-5 | mỗi cột một ô lọc dưới tiêu đề (hàng 2e), cách gõ «<=5», «2-5», giá theo tỷ, ngăn «Lọc» trên điện thoại | nút «Xoá lọc» trên thanh công cụ và chip điện thoại chỉ ghi tên cột | chủ kho duyệt «Lọc (A)» ngày 27/11: thêm dải «Đang lọc» bằng lời thường có «Xoá tất cả», một chỗ xoá duy nhất; Hỏi-3 ngày 28/11: điện thoại đọc cùng lời như máy tính |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này thêm lời cho bộ lọc của chính khuôn Lưới |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |
| FilterStrip | filter-sidebar-5 | evidence/reui/filter-sidebar-5.png | |
| FilterStrip | data-grid-filtering-2 | evidence/reui/data-grid-filtering-2.png | |

Khối của màn không đổi: data-grid-editing-6 đã chọn ở hồ sơ `sua-tren-o`; hàng này chỉ thêm dải và dấu trong khối ấy.

### Ma trận trạng thái

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai); chưa có dòng thì chưa có dải |
| Trống | đạt | tests/e2e/screens/screens.spec.ts (công thức trong) |
| Không có dòng nào khớp | đạt | tests/e2e/loc-loi-thuong.spec.ts (AC-9: câu nêu các bộ lọc đang bật, lối thoát «Xoá lọc»); tests/e2e/screens/screens.spec.ts (công thức tim-khong-ra) |
| Lỗi | đạt | tests/e2e/screens/screens.spec.ts (công thức loi) |
| Một phần hỏng | đạt | tests/e2e/screens/screens.spec.ts (công thức mot-phan-hong) |
| Chữ dài | đạt | tests/e2e/loc-loi-thuong.spec.ts (AC-1 ở 360: chip dài xuống hàng, trang không cuộn ngang) |
| Không đủ quyền | đạt | tests/e2e/loc-loi-thuong.spec.ts (AC-8: đường dẫn nêu cột người xem không có thì hiện chip «không áp được») |
| Xung đột khi lưu | không áp | Lọc không ghi gì lên máy chủ |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng |
| Mất mạng khi lưu | không áp | Lọc chạy trên các dòng lưới đã có, không gọi mạng; ngoại tuyến là việc sau MVP |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| DataGrid | trong-kho | | | | |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| FilterStrip | ve-tay | `node tools/reui_catalog/tra.mjs active filters chips clear` và thành phần `filters` của ReUI trong kho | filter-sidebar-5 | filter-sidebar-5 là ngăn lọc của cửa hàng, chip của nó chỉ ghi giá trị và nằm trong ngăn; data-grid-filtering-2 và thành phần `filters` là bộ dựng luật lọc riêng, thay hàng ô lọc dưới tiêu đề mà chủ kho bảo giữ (hàng 2e); dải chỉ cần chip «<Tên cột>: <lời>» bỏ được và «Xoá tất cả», ghép từ Badge và Button theo ảnh chủ kho đã duyệt 28/11 | |
