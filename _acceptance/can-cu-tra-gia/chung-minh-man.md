# Chứng minh màn — can-cu-tra-gia

Hàng 14b thêm tab thứ tư «So giá» vào trạng thái Gọi của hồ sơ căn trên Bảng hàng (hàng 14a); không thêm màn.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | khối «Cùng loại trong toà» của hàng 28 (AC-5) và giá đáy trên đường chủ nhà của hàng 29 (AC-3) | luật chọn căn so (cùng toà, cùng số phòng ngủ, Đang bán và Đang giao dịch, dải trên về tay); căn chỉ biết toà thì so cả toà; giá đáy chỉ người thấy nguồn đọc, không lưu trên máy | khối lịch sử trả giá riêng; câu chủ nói kèm giá đáy; dải theo m² | tab «Lịch sử» của 14a đã liệt đổi giá và cuộc gọi, câu chủ nói vào ghi chú cuộc gọi, dải tính trên tổng về tay (đặc tả §Từ Quỹ hàng, Hỏi-3, Hỏi-5) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng 14b thêm một tab vào trạng thái Gọi của khuôn hồ sơ căn (`design/patterns/ho-so-can.md`), không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |
| BandBar | stats-4 | evidence/reui/stats-4.png | |
| BandBar | chart-35 | evidence/reui/chart-35.png | |
| BandBar | data-grid-advanced-3 | evidence/reui/data-grid-advanced-3.png | |
| CompareTab | comparison-1 | evidence/reui/comparison-1.png | |
| CompareTab | comparison-2 | evidence/reui/comparison-2.png | |
| CompareTab | compare-2 | evidence/reui/compare-2.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/ghi-cuoc-goi/evidence/reui/`).
Ảnh sáu ứng viên của hai khối chụp trang khối trên reui.io ngày 2026-12-12, khổ 1440.

Khối `BandBar` và `CompareTab` không chọn ứng viên nào (bậc `ve-tay`, nhập kho ở `design/intake.yaml`). `stats-4` có
thanh tiến độ một chiều từ 0 tới mục tiêu, không có ba mốc thấp · giữa · cao và chấm «căn này»; `chart-35` là biểu đồ cột
theo giờ, quá nặng cho một thanh; `data-grid-advanced-3` vẽ thanh lệch hai phía trong ô lưới, mà khuôn hồ sơ cấm
`DataGrid`. `comparison-1` và `comparison-2` so hai hay ba sản phẩm theo cột thông số, kèm ảnh và nút mua; `compare-2` là
bảng tính năng ba cột với dấu tích. Tab cần ba số cạnh nhau rồi một danh sách ngắn nhiều căn cùng một bộ cột, không chọn
«bên thắng» và không gợi ý giá (đặc tả §3.4, câu «bật khi»). Hai khối ghép từ `Badge`, `Tooltip`, `Field`, `InputGroup`,
`Skeleton` của kho và mẫu bảng nhẹ `role="table"` của 14a.

### Ma trận trạng thái

Đo trên tab «So giá» và bản gọn cạnh «Tính giá». Các trạng thái của lưới là của hàng 10, của trạng thái Gọi là của 14a,
không đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/can-cu-tra-gia-man.test.tsx (trang-thai, dang-tai: khung chờ đúng chỗ từng khối, ô gõ được) |
| Trống | đạt | tests/can-cu-tra-gia-man.test.tsx (trang-thai: không căn so ra câu trống, không dải; chưa nói giá đáy ra «—» kèm «chủ chưa nói») |
| Không có dòng nào khớp | không áp | Tab không có ô lọc hay ô tìm; căn so do luật chọn, không do người lọc |
| Lỗi | đạt | tests/can-cu-tra-gia-man.test.tsx (loi-doc-4-o: mỗi khối đọc hỏng nói lỗi kèm «Thử lại») |
| Một phần hỏng | đạt | tests/can-cu-tra-gia-man.test.tsx (loi-doc-4-o: một khối hỏng, khối kia và ô «Giá đáy mới» vẫn dùng được; thử lại chỉ đọc khối đó) |
| Chữ dài | đạt | tests/e2e/can-cu-tra-gia.spec.ts (khong-cuon-ngang: không cuộn ngang, không chữ bị cắt ở 1024 và 1440, sáng và tối) |
| Không đủ quyền | đạt | tests/can-cu-tra-gia-man.test.tsx (trang-thai: 403 không số, không ô); tests/e2e-db/can-cu-tra-gia.spec.ts (dau-khach-khong-doc-gia-day) |
| Xung đột khi lưu | đạt | tests/can-cu-tra-gia-man.test.tsx (luu-hong-giu-o: ô conflict giữ giá đáy đã gõ) |
| Phiên hết hạn | đạt | tests/can-cu-tra-gia-man.test.tsx (khong-luu-tren-may: đọc và lưu không ghi giá đáy vào trình duyệt); lối hết phiên của cửa ghi là của 14a, không đổi |
| Mất mạng khi lưu | đạt | tests/can-cu-tra-gia-man.test.tsx (luu-hong-giu-o: ô offline giữ giá đáy đã gõ) |
| Link hết hạn | không áp | Chỉ có ở trang khách |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Tabs | trong-kho | | | | tab thứ tư «So giá» trong hàng tab của 14a, giữ nội dung khi đổi tab |
| Field | trong-kho | | | | ô «Giá đáy mới» kèm nhãn, dòng lần trước, câu lỗi hay dòng đọc lại |
| InputGroup | trong-kho | | | | ô gõ giá đáy kèm hậu tố đơn vị |
| Badge | trong-kho | | | | nhãn lệch và trạng thái căn so, cùng nhãn với Bảng hàng |
| Tooltip | trong-kho | | | | phạm vi so và lý do căn chưa tính được về tay |
| Skeleton | trong-kho | | | | khung chờ của dải ba số và danh sách |
| Button | trong-kho | | | | «Thử lại» của khối đọc hỏng |
| BandBar | ve-tay | `node tools/reui_catalog/tra.mjs range bar`, `progress meter stat`, `diverging bar` (ghim 2026-11-11) | stats-4 | thanh tiến độ một chiều tới mục tiêu; tab cần ba mốc thấp · giữa · cao và chấm «căn này» | |
| CompareTab | ve-tay | `node tools/reui_catalog/tra.mjs comparison table price`, `spec comparison`, `side by side compare` (ghim 2026-11-11) | comparison-2 | so hai sản phẩm theo cột, chọn bên thắng, kèm ảnh và nút mua; tab cần ba số rồi danh sách nhiều căn, không gợi ý giá | |
