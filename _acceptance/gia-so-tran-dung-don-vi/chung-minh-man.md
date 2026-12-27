# Chứng minh màn — gia-so-tran-dung-don-vi

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11, bước 4 «Xem trước» | trọn bảng xem trước | không bỏ gì thêm | hàng này chỉ thêm dòng «đọc là …» dưới chữ gốc của ô giá |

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

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`) và ở các hàng nạp tệp sau đó. Hàng này không thêm
khối: ô giá ở bước Xem trước thêm một dòng, và trên bảng thêm một dòng tổng. Dòng dưới nêu bài đo phần hàng này đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/gia-so-tran-dung-don-vi-man.test.tsx (tệp không có ô nhân thì không có dòng tổng; ô tự ghi đơn vị không có dòng nào) |
| Không có dòng nào khớp | không áp | hàng này không thêm ô lọc |
| Lỗi | đạt | tests/gia-so-tran-dung-don-vi-man.test.tsx (ô bị hỏi không hiện giá đã đọc) |
| Một phần hỏng | đạt | tests/gia-so-tran-dung-don-vi.test.ts (cột nghìn đồng có ô ra ngoài khoảng: chỉ ô ấy bị hỏi) |
| Chữ dài | đạt | tests/e2e/gia-so-tran-dung-don-vi.spec.ts (giá dài nhất không bị cắt ở 768, 1024 và 1440) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | không áp | giá chỉ ghi khi Áp dụng, qua cửa nhập đã có |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
