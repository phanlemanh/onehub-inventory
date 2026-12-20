# Chứng minh màn — nap-tep-tach-o-nhieu-nghia

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn luồng năm bước và bước Giá trị và mã | cách đọc cả ô như một giá trị | hàng này chỉ thêm cách tách ô nhiều nghĩa và câu đề xuất trạng thái ở bước Giá trị và mã |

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

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`). Dòng dưới nêu bài đo phần hàng này thêm: nhóm ô
tách và câu đề xuất bán ở bước Giá trị và mã.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/nhap-tep-tach-o-man.test.tsx (ô không tách thì không hiện nhóm; tệp chỉ có chữ cọc thì không hỏi đề xuất) |
| Không có dòng nào khớp | không áp | nhóm ô tách và câu đề xuất không có ô lọc |
| Lỗi | đạt | tests/nhap-tep-tach-o-ghi.test.ts (ghi chú không có chỗ đi thì ô đọc nguyên cả ô và vẫn hỏi như trước) |
| Một phần hỏng | đạt | tests/nhap-tep-tach-o-man.test.tsx (dòng có cột trạng thái nói khác thì hiện cả hai, không chọn bên nào) |
| Chữ dài | đạt | tests/e2e-db/nhap-tep-tach-o.spec.ts (ảnh bước ở bốn khổ, sáng và tối; dưới 768 px không gì tràn khỏi hộp) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | không áp | câu trả lời đề xuất chỉ ghi khi Áp dụng, qua cửa nhập đã có |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
