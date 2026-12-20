# Chứng minh màn — nap-tep-gia-tri-theo-nhom

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn luồng năm bước và bước Giá trị và mã | ô gõ tay của câu giá trị ở cột tập đóng | hàng này chỉ đổi câu giá trị thành câu nhóm trả lời bằng nút |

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

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`). Dòng dưới nêu bài đo phần hàng này thêm: câu
nhóm ở bước Giá trị và mã. Kết quả từ lượt chạy thử ở 4e128094c (E2 trên Studio, E5 trên Mac mini M6); lượt chấm S4 đo lại.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | không áp | bước Giá trị và mã không mở khi không có câu nào |
| Không có dòng nào khớp | không áp | câu nhóm không có ô lọc |
| Lỗi | đạt | tests/nhap-tep-gia-tri-nhom-man.test.tsx (câu nghi ngờ của NT-C giữ ô nhập và lý do) |
| Một phần hỏng | đạt | tests/nhap-tep-gia-tri-nhom-man.test.tsx (nhóm sáu cách viết, màn hiện bốn, nút trả lời cả sáu) |
| Chữ dài | đạt | tests/e2e-db/nhap-tep-gia-tri-nhom.spec.ts (không chữ tràn ở 1024 và 1440, sáng và tối) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | không áp | câu trả lời chỉ ghi khi Áp, qua cửa nhập đã có |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Button | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
