# Chứng minh màn — ap-quyet-dinh-thiet-ke-0312

Hợp đồng không khai màn sản phẩm (`screens: []`): vòng này áp tám quyết định thiết kế lên App Shell và các khung có sẵn,
không dựng màn nào. Tệp này giữ bảng Khối cho hai tệp thành phần mới của vòng (quyết định 0023, hàng 1q). Ứng viên ReUI
đọc bằng `node tools/reui_catalog/tra.mjs` trên danh mục ghim ngày 2026-11-11, ngày 03/12/2026.

## Màn app-shell

### Khối

| Khối          | Bậc    | Đã tra                                                                                        | Ứng viên gần nhất                       | Vì sao không dùng                                                                                                                                                  | Cách                                                                                         |
| ------------- | ------ | --------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| BottomBar     | ve-tay | `tools/reui_catalog` «bottom navigation bar mobile tab bar»                                   | c-navigation-menu-3, settings-7         | Danh mục không có thanh dưới cho điện thoại: c-navigation-menu-3 là trình đơn thả xuống có biểu tượng, settings-7 là thanh thẻ bên cạnh trong một trang cài đặt | ghép `Link` của Next và biểu tượng lucide, đọc mục bằng đúng luật của thanh bên (`visibleNav`) |
| NavSheetClose | ve-tay | `tools/reui_catalog` «sheet close button»                                                     | c-dialog-5, c-sheet-2                   | c-dialog-5 là nút đóng riêng của hộp thoại; ngăn điều hướng của bộ thanh bên tự giấu nút đóng của nó, nên cần nút gắn vào chính ngăn ấy                              | bọc `SheetClose` và `Button` ghost cỡ biểu tượng của kho, cỡ 44 px đặt ở vỏ bọc               |

### Ứng viên ReUI

| Cho           | Ứng viên            | Ảnh | Chọn |
| ------------- | ------------------- | --- | ---- |
| BottomBar     | c-navigation-menu-3 |     |      |
| BottomBar     | settings-7          |     |      |
| NavSheetClose | c-dialog-5          |     |      |
| NavSheetClose | c-sheet-2           |     |      |
