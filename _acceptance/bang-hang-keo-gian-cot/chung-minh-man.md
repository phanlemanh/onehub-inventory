# Chứng minh màn — bang-hang-keo-gian-cot

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/bang-hang.md | Sheet đọc theo cột, bề rộng cột do mã định | bề rộng tự tính theo nhãn, kiểu và chữ dài nhất là mặc định | bề rộng cố định không ai đổi được | chủ kho 16/12 17:24 «với data grid thường cho người dùng kéo giãn các cột?» |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng BH-5 chỉ thêm mép kéo ở đầu cột và một dòng trong «Hiển thị», vùng lưới giữ nguyên khuôn |

### Ứng viên ReUI

Hai khối Lưới của ReUI có kéo cột (`data-grid-columns-3`, `data-grid-drag-drop-3`) và khối đã làm hình mẫu cho dòng công cụ.
Cả hai dùng chế độ kéo cột có sẵn của Data Grid; chế độ ấy ghi bề rộng vào biến CSS mang mã cột, mà mã cột của kho có dấu
chấm nên mọi cột thành rộng bằng nhau. Vì thế không khối nào được cài: mép kéo viết tay, cùng dáng (vạch ở mép, con trỏ kéo).

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-drag-drop-3 | evidence/reui/data-grid-drag-drop-3.png | |
| màn | data-grid-columns-4 | evidence/reui/data-grid-columns-4.png | |

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| ColumnResizeHandle | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| ColumnResizeHandle | data-grid-drag-drop-3 | evidence/reui/data-grid-drag-drop-3.png | |

### Ma trận trạng thái

Hàng BH-5 chỉ thêm mép kéo ở đầu cột; vùng lưới giữ mọi trạng thái của màn mẫu (`_acceptance/bang-hang-ban-doc/`).

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/screens/screens.spec.ts (công thức cho-tai, khung chờ cùng bố cục; chưa có đầu cột nên chưa có mép kéo) |
| Trống | đạt | tests/e2e/screens/screens.spec.ts (công thức trong: khối trống, không có lưới nên không có mép kéo) |
| Không có dòng nào khớp | đạt | tests/e2e/screens/screens.spec.ts (công thức tim-khong-ra) |
| Lỗi | không áp | Mép kéo không đọc gì từ máy chủ: lỗi là của vùng lưới (màn mẫu) |
| Một phần hỏng | đạt | tests/column-resize.test.ts (chỗ nhớ hỏng một phần: giữ số đọc được, bỏ số hỏng) |
| Chữ dài | đạt | tests/e2e/bang-hang-keo-gian-cot.spec.ts (AC-6: cột hẹp nhất và rộng nhất; AC-1: kéo rộng để đọc trọn) |
| Không đủ quyền | không áp | Bề rộng cột không theo quyền: vai nào xem được Bảng hàng thì kéo được |
| Xung đột khi lưu | không áp | Không lưu lên máy chủ: bề rộng nằm trên máy |
| Phiên hết hạn | không áp | Của khung (App Shell), không của vùng |
| Mất mạng khi lưu | không áp | Không lưu lên máy chủ |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | mép kéo ở đầu cột khi màn bật; bề rộng đã kéo thay bề rộng tự tính, mức của cột đứng yên tính theo bề ngang lưới |
| ColumnResizeHandle | ve-tay | data grid column resizing resizable columns | data-grid-columns-3 | chế độ kéo cột của khối ghi bề rộng vào biến CSS mang mã cột; mã cột của kho có dấu chấm nên mọi cột rộng bằng nhau | mép kéo `separator` ở cạnh phải đầu cột, vạch dẫn khi kéo, đổi bằng phím |
| DisplayMenu | trong-kho | | | | thêm dòng «Trả bề rộng cột về mặc định» khi đã có cột kéo |
