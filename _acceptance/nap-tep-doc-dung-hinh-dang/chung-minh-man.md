# Chứng minh màn — nap-tep-doc-dung-hinh-dang

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn luồng năm bước, bước 1 «Chọn tệp» | không bỏ gì thêm | hàng này chỉ thêm khối «Đọc từ tệp» vào bước 1, dòng ô lỗi ở bước 4 và 5, và sửa thanh bước |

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

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`). Dòng dưới nêu bài đo phần hàng này thêm.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/nhap-tep-hinh-dang.test.ts |
| Không có dòng nào khớp | không áp | khối «Đọc từ tệp» không có ô lọc: nó liệt mười dòng có chữ đầu của trang |
| Lỗi | đạt | tests/nhap-tep-hinh-dang-man.test.tsx |
| Một phần hỏng | đạt | tests/nhap-tep-o-loi.test.ts |
| Chữ dài | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Frame | trong-kho | | | | |
| Stepper | trong-kho | | | | |
| Item | trong-kho | | | | |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| Select | trong-kho | | | | |
| solution-crm-6 | reui | `node tools/reui_catalog/tra.mjs import wizard csv --loai block` | solution-crm-6 | — (được chọn ở hàng 11) | chọn khối |

### Vùng

| Khối | Vùng | Xử lý | Lý do |
| --- | --- | --- | --- |
| solution-crm-6 | tiêu đề và dòng tệp đang nạp | lấy | người luôn thấy đang ở bước nào và tệp nào |
| solution-crm-6 | thanh năm bước | lấy | khung của họ Luồng nhiều bước; hàng này sửa khoảng hở để bước cuối dừng ở mép phải |
| solution-crm-6 | vùng thả tệp | lấy | chọn hay thả một tệp `.xlsx`/`.csv` |
| solution-crm-6 | chân bước với nút bước kế | lấy | «Quay lại» và «Tiếp», nút Áp ở bước Xem trước |
| solution-crm-6 | nhãn đối tượng ở góc tiêu đề | bỏ | chỉ nạp vào Bảng hàng |
| solution-crm-6 | danh sách tệp đã tải lên | bỏ | một lần nạp một tệp |
| solution-crm-6 | ô chọn nơi nhập | bỏ | đích luôn là Bảng hàng của sàn đang chọn |
| solution-crm-6 | công tắc «dòng đầu là tiêu đề» | bỏ | thay bằng khối «Đọc từ tệp»: máy chọn sẵn dòng tiêu đề, người đổi ở bản xem nhanh |
| solution-crm-6 | khối «Đọc từ tệp» (trang, gộp, dòng tiêu đề) | thêm | tệp nhiều trang và tệp có dòng tên tài liệu (HD1, HD2); ghép từ Item, Badge, Button của kho |
| solution-crm-6 | lần nhập gần đây | thêm | giữ từ hàng 7d |
| solution-crm-6 | băng mất mạng và xung đột | thêm | giữ từ hàng 11 |
