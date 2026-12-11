# Chứng minh màn — nap-tep-ghep-cot-theo-chuan

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn luồng năm bước, bước 1 «Chọn tệp» và khối «Đọc từ tệp» của NT-A | bảng ghép cột theo cột tệp của bước 2 | hàng này thay bước 2 bằng bảng bốn cột theo trường chuẩn (lối C chủ kho chốt 09/12); các bước khác giữ nguyên |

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

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`) và hàng NT-A. Dòng dưới nêu bài đo phần hàng
này thêm: bảng bốn cột của bước Ghép cột.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/nhap-tep-ghep-cot.test.ts (ca 13: không ghép được mã thì chặn «không có cột mã căn») |
| Không có dòng nào khớp | không áp | bảng bốn cột không có ô lọc: nó liệt mọi thứ sản phẩm cần biết |
| Lỗi | đạt | tests/nhap-excel-may-chu.test.ts (cột chủ nhà gửi vào trường bị từ chối 422) |
| Một phần hỏng | đạt | tests/nhap-tep-ghep-cot.test.ts (ca 11: tên cột hỏng mượn tên trang cùng hình) |
| Chữ dài | đạt | tests/e2e-db/nhap-excel.spec.ts (không ô nào tràn chữ ở 1024 và 1440) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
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

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| solution-crm-6 | tiêu đề, thanh năm bước, chân bước | lấy | giữ từ hàng 11 và NT-A |
| solution-crm-6 | bảng ghép theo cột tệp của bước 2 | bỏ | thay bằng bảng bốn cột theo thứ sản phẩm cần biết (lối C chủ kho chốt 09/12) |
| solution-crm-6 | bảng bốn cột: thứ cần biết, lấy từ cột, ba ví dụ, máy đoán thế nào | thêm | GH1; ghép từ Badge, Button, Select của kho; ngoại lệ khuôn đã khai ở `design/patterns/luong-nhieu-buoc.md` |
| solution-crm-6 | ba dòng gập: thông tin tệp không có, trường riêng, hồ sơ chủ nhà và số thứ tự | thêm | GH2, GH5; mở bằng bàn phím |
