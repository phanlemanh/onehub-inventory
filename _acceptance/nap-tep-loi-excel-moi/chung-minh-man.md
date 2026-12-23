# Chứng minh màn — nap-tep-loi-excel-moi

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11, bước 1 «Chọn tệp» | trọn luồng năm bước và khối «Đọc từ tệp» của NT-A | không bỏ gì thêm | hàng này chỉ thêm chữ vào khối ghi chú của bước 1 |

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

Màn đã qua ma trận ở hàng 11, NT-A và NT-P. Dòng dưới nêu bài đo phần hàng này thêm; dòng nào hàng này không chạm thì dẫn bài đã có của cùng bước.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nap-tep-chon-tep-ro-man.test.tsx (ca 6, hàng này không đổi) |
| Trống | đạt | tests/nhap-tep-loi-excel-moi-man.test.tsx (ca 5: tệp không có ô lỗi thì không có khối ghi chú) |
| Không có dòng nào khớp | không áp | bước 1 không có ô lọc |
| Lỗi | đạt | tests/nap-tep-chon-tep-ro-man.test.tsx (ca 5: tệp hỏng; phần dữ liệu lỗi bị hỏng thì ô vẫn là #VALUE!, đo ở tests/nhap-tep-loi-excel-moi.test.ts) |
| Một phần hỏng | đạt | tests/nhap-tep-loi-excel-moi-man.test.tsx (ca 1 tới 4: ô lỗi mang dấu cạnh các ô thường) |
| Chữ dài | đạt | tests/e2e/nap-tep-chon-tep-ro.spec.ts (khối ghi chú của NT-P, hàng này chỉ thêm dòng) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | không áp | bước 1 không lưu gì; lưu ở bước Áp, đo ở hàng 11 |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | không áp | bước 1 đọc tệp ngay trên trình duyệt, không gửi gì |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

Hàng này không thêm khối nào: chỉ thêm dòng chữ vào khối ghi chú đã có.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
| FilePick | trong-kho | `design/intake.yaml` — dòng FilePick (nguồn c-file-upload-4, hồ sơ nap-tep-chon-tep-ro, duyệt 21/12) | | | |
| Frame | trong-kho | | | | |
| DataGrid | trong-kho | | | | |
| Badge | trong-kho | | | | |
