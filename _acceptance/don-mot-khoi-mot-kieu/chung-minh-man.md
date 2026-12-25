# Chứng minh màn — don-mot-khoi-mot-kieu

Hợp đồng không khai màn sản phẩm (`screens: []`): vòng này đưa các chỗ lệch về khối chung trên màn đã có, không dựng màn
nào. Tệp này giữ bảng Khối cho hai tệp thành phần mới của vòng (quyết định 0023). Cả hai là phần đang có của sản phẩm rút
lên dùng chung, đã nêu ở mục «Xuất xứ component» của `design.md` khi qua Cổng Phạm vi ngày 24/12/2026. Ứng viên ReUI đọc
bằng `node tools/reui_catalog/tra.mjs` trên danh mục ghim ngày 2026-11-11, ngày 25/12/2026.

## Màn nhap-tep

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| ChoiceButton | ve-tay | `tools/reui_catalog` «toggle group single choice buttons» | c-toggle-group-2 | Nhóm toggle giữ luôn phím, vai ARIA và cách bỏ chọn, trong khi sáu nơi dùng có phím tắt và cách bỏ chọn riêng đã ký; và nó không có dấu ✓ | nâng nút trả lời của Nạp tệp lên dùng chung, ghép từ `Button` của kho |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| ChoiceButton | c-toggle-group-2 | | |
| ChoiceButton | c-toggle-group-5 | | |

## Màn company-layer

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| StateMenu | ve-tay | `tools/reui_catalog` «dropdown menu radio filter button status» | c-dropdown-menu-14 | Ví dụ chỉ là menu chọn một: không đếm số dòng từng trạng thái, không giữ các bộ lọc khác của lưới, không có dấu đang lọc | rút nút «Tình trạng» của Bảng hàng lên dùng chung, ghép từ `DropdownMenu` và `Button` của kho |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| StateMenu | c-dropdown-menu-14 | | |
| StateMenu | c-dropdown-menu-7 | | |
