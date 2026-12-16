# Chứng minh màn — sua-tin-rao-cat-gia-1024

Hàng sửa bố cục của một phần đã có trong hồ sơ căn («Các lần chào của căn»). Không thêm màn, không thêm khối. Ảnh ứng viên chép
từ hồ sơ `khung-luoi-va-ngan-chi-tiet-3`.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | ruột hồ sơ theo solution-crm-4, hồ sơ mở cạnh bảng | trọn khung hồ sơ và thứ tự phần | không bỏ gì | hàng này chỉ đổi cách một phần xuống dòng khi hồ sơ hẹp |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng này không đổi họ của màn |

### Ứng viên ReUI

Không chọn lại khối màn: khung vẫn là khối đã chọn ở hồ sơ `sua-tren-o`. Ba ứng viên là bản đã so ở hồ sơ ấy.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

### Ma trận trạng thái

Màn đã qua ma trận ở `_acceptance/khung-luoi-va-ngan-chi-tiet-3/chung-minh-man.md`; hàng này thêm bài ở dòng «Chữ dài».

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai) |
| Trống | đạt | tests/e2e/screens/screens.spec.ts (công thức trong) |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức tim-khong-ra) |
| Lỗi | đạt | tests/e2e/screens/screens.spec.ts (công thức loi) |
| Một phần hỏng | đạt | tests/e2e/screens/screens.spec.ts (công thức mot-phan-hong) |
| Chữ dài | đạt | tests/e2e/khung-luoi-3.spec.ts (LC-4: chữ giãn, trạng thái và giá dài nhất, giá · ngày không bị cắt) |
| Không đủ quyền | đạt | tests/e2e/khung-luoi-3.spec.ts (AC-4 của VP10-3: ô chọn của thẻ theo vai) |
| Xung đột khi lưu | không áp | Phần này chỉ đọc |
| Phiên hết hạn | không áp | Của khung App Shell, không của phần này |
| Mất mạng khi lưu | không áp | Phần này không ghi gì |
| Link hết hạn | không áp | Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| RecordPanel | trong-kho | | | | |
| Button | trong-kho | | | | |
