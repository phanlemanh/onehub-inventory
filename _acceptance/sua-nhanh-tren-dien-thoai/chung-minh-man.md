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

Không chọn lại: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/sua-tren-o/evidence/reui/`); hàng 3d
không đổi khối nào của màn. Ngăn đáy là `Sheet` của bộ kit (đã dùng ở ngăn «Lọc» của danh sách thẻ), hộp hỏi thêm là
`StatusNeedsDialog` của hàng 4 — cả hai ở bậc `trong-kho`.
