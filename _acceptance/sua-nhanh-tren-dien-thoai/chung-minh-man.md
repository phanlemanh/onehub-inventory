# Chứng minh màn — sua-nhanh-tren-dien-thoai

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng 3d điền khe
`record-quick-edit` của hồ sơ căn (`design/patterns/ho-so-can.md`, cũng `Màn: inventory`): chạm khối giá và huy hiệu
trạng thái dưới 768 px mở ngăn đáy của kho. Không thêm màn. Ma trận trạng thái, bảng Khối điền trước lượt chấm (từ
`implemented`).

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | Quỹ hàng `docs/product/tham-chieu.md` dòng 139: «điện thoại dùng nút kết quả gọi và màn sửa nhanh»; câu giao hàng 3d: chạm khối giá và huy hiệu trạng thái trong hồ sơ mở ngăn sửa từ đáy màn | chạm vào chính khối đang đọc; ngăn từ đáy | màn sửa nhanh riêng (trang mới) | khuôn hồ sơ của kho cấm thêm phần, thêm nút chính; ngăn đáy giữ người ở trong hồ sơ |
| docs/tri-thuc/wiki/chu-de/sua-tren-o-va-dan-excel.md | giá đổi quá 20% hỏi lại cũ → mới; Đã bán hỏi giá chốt và ngày; chỉ bước hợp lệ | cả ba luật, qua `edit-rules.ts` của hàng 4 | — | luật đã có một nguồn ở hàng 4 |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng 3d thêm lối sửa thứ hai trong hồ sơ của màn ấy, dưới 768 px, bằng `Sheet` và `StatusNeedsDialog` có sẵn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |
| BottomSheet | c-sheet-3 | evidence/reui/c-sheet-3.png | |
| BottomSheet | sheet-8 | evidence/reui/sheet-8.png | |
| BottomSheet | c-drawer-1 | evidence/reui/c-drawer-1.png | |

Không chọn lại: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/sua-tren-o/evidence/reui/`); hàng 3d
không đổi khối nào của màn. Ngăn đáy là `Sheet` của bộ kit (đã dùng ở ngăn «Lọc» của danh sách thẻ), hộp hỏi thêm là
`StatusNeedsDialog` của hàng 4 — cả hai ở bậc `trong-kho`.

Khối `BottomSheet` không chọn ứng viên nào (bậc `ve-tay`): `c-sheet-3` chỉ cho thấy `Sheet` mở từ cạnh nào cũng được — đúng
thứ bộ kit đã cài, `BottomSheet` bọc nó mà không thêm gì; `sheet-8` là ngăn bên phải với biểu mẫu hai phần, không mở từ đáy;
`c-drawer-1` là `Drawer` (gói `vaul`), luật canh hành vi cấm màn nhập thẳng. Luật canh hành vi (`tests/behavior-guard.test.ts`)
cấm tệp của module nhập `ui/sheet`, nên ngăn đáy vào `src/components/candidate/` (giám sát duyệt lối A, 2026-12-08, luật 31).

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| BottomSheet | ve-tay | `node tools/reui_catalog/tra.mjs bottom sheet` (ghim 2026-11-11) | c-sheet-3 | chỉ là ví dụ `Sheet` của bộ kit mở từ một cạnh; ngăn đáy cần thêm tiêu đề bắt buộc, chân 44 px và trả tiêu điểm | |
| FormDialog | trong-kho | | | | |
| Button | trong-kho | | | | |
| Input | trong-kho | | | | |
| Badge | trong-kho | | | | |
