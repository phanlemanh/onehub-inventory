# Chứng minh màn — nap-tep-doc-dung-gia-tri

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn luồng năm bước | không bỏ gì | hàng này chỉ thêm câu lý do, một dòng tổng và nút chọn dòng vào hai bước đã có |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn này là màn mẫu của họ Luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md` ghi `Màn: nhap-tep`) |

### Ứng viên ReUI

Không chọn lại khối màn: khung vẫn là khối đã chọn ở hàng 11. Hai ứng viên là bản đã so ở hàng ấy.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png | |

### Ma trận trạng thái

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`), NT-A và NT-B. Dòng dưới nêu bài đo phần hàng
này thêm: câu hỏi có lý do, dòng dữ liệu người, nút chọn dòng và dòng tổng lý do.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/nhap-tep-gia-tri-man.test.tsx (tệp không có ô đáng ngờ: không câu hỏi, không dòng tổng) |
| Không có dòng nào khớp | không áp | bước Giá trị và mã không có ô lọc |
| Lỗi | đạt | tests/nhap-excel-may-chu.test.ts |
| Một phần hỏng | đạt | tests/nhap-tep-gia-tri-dong.test.ts (dòng có mã căn là ngày không thành tin, các dòng khác vẫn áp) |
| Chữ dài | đạt | tests/e2e-db/nhap-tep-gia-tri.spec.ts (không chữ nào tràn khỏi câu hỏi và dòng tổng ở 1024 và 1440) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Button | trong-kho | | | | |
| Input | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| solution-crm-6 | tiêu đề, thanh năm bước, chân bước | lấy | giữ từ hàng 11 |
| solution-crm-6 | câu hỏi của bước Giá trị và mã | lấy | giữ ô trả lời, thêm một câu lý do |
| solution-crm-6 | dòng dữ liệu người, nút chọn dòng của mã trùng | thêm | AC-5, AC-6; ghép từ Button của kho |
| solution-crm-6 | dòng tổng lý do dưới bốn số đếm của bước Xem trước | thêm | AC-2, AC-3, AC-5; danh sách chữ thường |
