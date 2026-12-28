# Chứng minh màn — hop-hoi-mot-cach-tra-loi

Hợp đồng không khai màn sản phẩm (`screens: []`): vòng này đổi cách mọi hộp trả lời, không dựng màn nào. Tệp này giữ bảng
Khối cho tệp thành phần mới duy nhất của vòng (quyết định 0023), dựng cho AC-12 đã duyệt ở Cổng Phạm vi ngày 27/12/2026.
Ứng viên ReUI đọc bằng `node tools/reui_catalog/tra.mjs` trên danh mục ghim ngày 2026-11-11, ngày 27/12/2026. Nó đứng ở
khung chung nên mọi màn đều có; ghi dưới `company-layer` là màn có nhiều hộp nhất.

## Màn company-layer

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| NoticeRegions | ve-tay | `tools/reui_catalog` «toast notification region position», «sonner toast action close button» | c-sonner-6 | Ví dụ là một lời báo có nút: không có chỗ đứng riêng cho loại chờ trả lời, không tránh thanh dưới, không ẩn khi có hộp mở. Nút và dáng của nó thì `Toaster` của kho đã có | ghép từ hai `Toaster` của kho, không đổi dáng lời báo |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| NoticeRegions | c-sonner-6 | | |
| NoticeRegions | c-sonner-18 | | |
