# Chứng minh màn — nap-tep-co-khong-giu-chu

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn luồng năm bước và bước Giá trị và mã | cách đọc ô có/không theo chữ đầu | hàng này chỉ đổi cách đọc ô của trường có/không: chữ còn lại vào ghi chú của tin hay thành câu hỏi, không thêm khối nào |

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

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`) và ở NT-C3
(`_acceptance/nap-tep-tach-o-nhieu-nghia/chung-minh-man.md`). Hàng này không thêm khối hay chữ nào trên màn: ô có/không
có thêm chữ đi vào nhóm ô tách hay câu hỏi đã có. Dòng dưới nêu bài đo phần hàng này đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/nhap-tep-co-khong-giu-chu.test.ts (ô một chữ có/không đọc như main 51ea28c0a, không hiện nhóm) |
| Không có dòng nào khớp | không áp | hàng này không thêm ô lọc |
| Lỗi | đạt | tests/db/nhap-tep-co-khong-giu-chu.db.test.ts (ghi chú không có chỗ đi hay quá dài thì ô đọc nguyên cả ô và hỏi người, không chữ nào mất) |
| Một phần hỏng | đạt | tests/nhap-tep-co-khong-giu-chu.test.ts (ô có dữ liệu người không tách; chữ đầu không phải có/không thì hỏi cả ô) |
| Chữ dài | đạt | tests/e2e-db/nhap-tep-tach-o.spec.ts (nhóm ô tách ở bốn khổ, sáng và tối; hàng này không đổi khối hiển thị) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | không áp | giá trị và ghi chú chỉ ghi khi Áp dụng, qua cửa nhập đã có |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
