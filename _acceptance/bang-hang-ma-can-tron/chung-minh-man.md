# Chứng minh màn — bang-hang-ma-can-tron

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | lưới thay Google Sheet, cột đầu là mã căn người của sàn gõ và đọc | cột đầu đọc được một căn mà không cần nhìn cột bên cạnh; lọc như Sheet bằng ô dưới tiêu đề | cột đầu chỉ mang số căn trần, toà nằm ở cột khác | câu giao của hàng BH-2: Đầu chủ đọc và gõ trọn một mã căn ở cột Căn, ô lọc Căn và ô tìm; bản thử chủ kho chốt 16/12 đã hiện trọn mã cho thấp tầng (figures/ban-thu-nha-pho-1440.jpg) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng BH-2 đổi chữ trong cột Căn và bề rộng cột, không đổi khuôn |

### Ứng viên ReUI

Không chọn khối nào: cột Căn là cột có sẵn của lưới trong kho (khối `DataRegion`); hàng chỉ đổi giá trị và bề rộng
cột. Hai ứng viên dưới là ứng viên cột của họ Lưới đã trình ở hàng trước (ảnh chép từ
`_acceptance/thap-tang-danh-muc-bang-hang/evidence/reui/`).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-5 | evidence/reui/data-grid-columns-5.png | |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |

### Ma trận trạng thái

Hàng BH-2 chỉ đổi chữ của cột Căn, luật tìm và lọc theo mã; mọi trạng thái của vùng là của màn mẫu
(`_acceptance/bang-hang-ban-doc/`), đo lại bằng cùng công thức, cộng các ca mã trọn.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai, khung chờ cùng bố cục) |
| Trống | đạt | tests/e2e/screens/screens.spec.ts (công thức trong, bước tiếp «Tải lại») |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức tim-khong-ra, lối thoát «Xoá lọc»); tests/bang-hang-ma-can-tron.test.ts (gõ mã trọn, số trần, chữ thường và khoảng trắng ở ô lọc Căn và ô tìm) |
| Lỗi | đạt | tests/e2e/screens/screens.spec.ts (công thức loi, «Thử lại») |
| Một phần hỏng | đạt | tests/e2e/screens/screens.spec.ts (công thức mot-phan-hong) |
| Chữ dài | đạt | tests/e2e/screens/screens.spec.ts (công thức chu-dai); tests/e2e-db/bang-hang-ma-can-tron.spec.ts (mã dài nhất của sàn mẫu đọc đủ ở 1440, «Về tay» trong khung nhìn đầu) |
| Không đủ quyền | đạt | tests/e2e/screens/screens.spec.ts (công thức khong-du-quyen) |
| Xung đột khi lưu | không áp | Cột Căn chỉ đọc: mã là dữ kiện của căn danh mục và lớp mã của sàn, dán không ghi nó |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng |
| Mất mạng khi lưu | không áp | Hàng không lưu gì; lọc và tìm nằm trên địa chỉ |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | cột Căn giữ chỗ, chữ là mã trọn; bề rộng cột đầu đo theo mã dài nhất (G-1812-38) |
| CommandDialog | trong-kho | | | | ô tìm ⌘K giữ nguyên, nhận mã trọn lẫn số trần |
