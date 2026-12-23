# Chứng minh màn — nap-tep-trang-dau-qua-dai

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11, bước 1 «Chọn tệp» | trọn luồng năm bước và khối «Đọc từ tệp» của NT-A | không bỏ gì thêm | hàng này chỉ thêm một dòng lý do dưới danh sách trang và đổi câu từ chối |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn này là màn mẫu của họ Luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md` ghi `Màn: nhap-tep`); hàng này không đổi khung |

### Ứng viên ReUI

Khung màn không chọn lại: khối solution-crm-6, chủ kho chọn 17/11. Hàng này không thêm khối nào.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png | |

### Ma trận trạng thái

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`) và ở
`_acceptance/nap-tep-doc-dung-hinh-dang/chung-minh-man.md`. Hàng này không thêm khối: thêm một dòng lý do dưới danh sách
trang và đổi câu từ chối. Dòng dưới nêu bài đo phần hàng này đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e/nap-tep-trang-dau.spec.ts (tệp 1.600.000 dòng: danh sách trang hiện trong 5 giây, câu đang đọc không còn) |
| Trống | đạt | tests/nap-tep-trang-dau.test.ts (trang quá dài cạnh trang trống hay chỉ có tiêu đề: từ chối, nêu tên trang) |
| Không có dòng nào khớp | không áp | hàng này không thêm ô lọc |
| Lỗi | đạt | tests/nap-tep-trang-dau-man.test.tsx (câu từ chối nêu trang, số dòng, mức; tệp .csv dài giữ câu cũ) |
| Một phần hỏng | đạt | tests/nap-tep-trang-dau-man.test.tsx (trang vừa đọc được, trang quá dài nằm lại danh sách kèm lý do) |
| Chữ dài | đạt | tests/e2e/nap-tep-trang-dau.spec.ts (danh sách trang và lý do không đẩy rộng trang; năm trang quá dài thì lý do nêu ba tên, đo ở bài màn) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | không áp | bước Chọn tệp không ghi gì; tệp chỉ ghi khi Áp dụng, qua cửa nhập đã có |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| Select | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
