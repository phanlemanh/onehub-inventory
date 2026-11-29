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
| HistoryTimeline | c-timeline-4 | evidence/reui/c-timeline-4.png | x |
| HistoryTimeline | c-timeline-7 | evidence/reui/c-timeline-7.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/sua-tren-o/evidence/reui/`).
Khối mới của hàng 3c là dòng thời gian ReUI `c-timeline-4` (lối A, chủ kho chọn ở Cổng Phạm vi, ảnh so ba lối
`proto/ba-loi.png`); nhóm ứng viên của khối ấy điền từ `implemented`.

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| c-timeline-4 | reui | kho chưa có dòng thời gian (`design/intake/`, `design/component-registry.json`); `tools/reui_catalog` «timeline» | c-timeline-7 | chấm màu một câu không phân biệt loại việc; chủ kho chọn lối A ở Cổng Phạm vi (Hỏi-1) | chọn khối |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| c-timeline-4 | nút đặc có hình theo loại việc | lấy | năm loại việc nhận ra bằng hình, đúng lối A chủ kho chọn |
| c-timeline-4 | đường nối giữa các việc | lấy | đọc thứ tự mới trước liền mạch |
| c-timeline-4 | tên việc | lấy | «Tạo lần chào», «Đổi giá»… là dòng chính của mỗi việc |
| c-timeline-4 | câu mô tả | lấy | thành chi tiết cũ → mới (giá, trạng thái) hay tên trường đã đổi |
| c-timeline-4 | dòng thời gian dưới mô tả | lấy | thành người làm theo vai («Bạn») và lúc làm |
| c-timeline-4 | dữ liệu mẫu Git | bỏ | thay bằng việc thật từ GET /api/v1/listings/{id}/events |
| c-timeline-4 | nhãn «Lần chào n» sau tên việc | thêm | căn có hơn một lần chào thì dòng nói việc của lần chào nào (AC-7) |
