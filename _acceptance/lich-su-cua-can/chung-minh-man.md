# Chứng minh màn — lich-su-cua-can

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng 3c thêm mục «Lịch sử»
và nút «Đã xác nhận với chủ nhà» vào hồ sơ căn của Bảng hàng; không thêm màn. Thứ tự phần và khe của hồ sơ căn là khuôn của hàng VP10 lát 2
`khung-luoi-va-ngan-chi-tiet-2` (G-2911-42); mục Lịch sử cắm vào khe `listing-history` của khuôn ấy. Ma trận trạng thái, bảng Khối và Vùng điền trước lượt chấm (từ `implemented`).

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | một căn một hồ sơ: cuộc gọi, ảnh, đổi giá, lịch xem đều ở đó; dòng lịch sử mới trước, giá và trạng thái cũ → mới, điện thoại gọn ba việc kèm «Xem cả N việc» | dòng thời gian trong hồ sơ, gọn ba việc trên điện thoại, người làm theo vai | Bảng hàng gấp từ sổ sự kiện (ADR-0008 của Quỹ hàng) | kho này ghi thẳng vào bảng lần chào ở sáu hàng đã ký; sổ chỉ thêm đặt cạnh, không thay |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng 3c chỉ thêm một mục cuối hồ sơ căn và một nút đầu mục lần chào |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/sua-tren-o/evidence/reui/`).
Khối mới của hàng 3c là dòng thời gian ReUI `c-timeline-4` (lối A, chủ kho chọn ở Cổng Phạm vi, ảnh so ba lối
`proto/ba-loi.png`); nhóm ứng viên của khối ấy điền từ `implemented`.
