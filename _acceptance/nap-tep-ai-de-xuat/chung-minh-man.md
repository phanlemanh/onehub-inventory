# Chứng minh màn — nap-tep-ai-de-xuat

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn luồng năm bước và bảng bốn cột của NT-B | không bỏ gì | hàng này chỉ thêm dấu «Máy đoán», một câu lý do và hai nút vào dòng của cột đã có |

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

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`), ở NT-B
(`_acceptance/nap-tep-ghep-cot-theo-chuan/chung-minh-man.md`) và ở hàng ghép cột nói rõ lý do chặn
(`_acceptance/ghep-cot-noi-ro-ly-do-chan/chung-minh-man.md`). Dòng dưới nêu bài đo phần hàng này thêm: dòng «Máy đoán»
của bước Ghép cột.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nap-tep-ai-man.test.tsx (ca 5: đề xuất đến sau, bước Ghép cột đã dùng được từ trước, không chờ AI) |
| Trống | đạt | tests/nap-tep-ai-man.test.tsx (ca 1: tệp không cột nào chờ thì không gọi, màn như hôm nay) |
| Không có dòng nào khớp | không áp | bảng bốn cột không có ô lọc: nó liệt mọi cột của tệp |
| Lỗi | đạt | tests/nap-tep-ai-man.test.tsx (ca 4: AI trả rỗng, lỗi 500, mất mạng, treo — không dấu, không dải báo, Tiếp bấm được) |
| Một phần hỏng | đạt | tests/db/nap-tep-ai-de-xuat.db.test.ts (khối f: rào bỏ đề xuất hỏng, giữ đề xuất hợp lệ của cột khác) |
| Chữ dài | đạt | tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts (ca 3b: tên 40 ký tự ở 1024); câu lý do xuống dòng trong ô lý do |
| Không đủ quyền | đạt | tests/db/nap-tep-ai-de-xuat.db.test.ts (khối a: Đầu khách và Quản trị sàn nhận 403, AI không được gọi) |
| Xung đột khi lưu | đạt | tests/nap-tep-ai-man.test.tsx (ca cuối: hai «Đúng» cùng một trường chuẩn, xem trước chặn cột thứ hai) |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
