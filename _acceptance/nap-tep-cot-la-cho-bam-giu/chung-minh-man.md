# Chứng minh màn — nap-tep-cot-la-cho-bam-giu

KÍN, theo hồ sơ.

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn luồng và bảng bốn cột của NT-B | không bỏ gì | hàng này thêm một khối dưới bảng đã có |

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

Màn đã qua ma trận ở hàng 11 và ở NT-B. Dòng dưới nêu bài đo phần hàng này thêm: khối cột chưa vào sàn và câu báo ở bước Xem trước.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/nap-tep-cot-la-man.test.tsx (tệp mà cột nào cũng đã biết thì không có khối) |
| Không có dòng nào khớp | không áp | khối không có ô lọc: nó liệt mọi cột còn chờ |
| Lỗi | đạt | tests/nap-tep-cot-la-man.test.tsx (cột trông như của người có lý do và hai nút) |
| Một phần hỏng | đạt | tests/nap-tep-cot-la-man.test.tsx (còn cột chờ thì Áp không mở lần nạp, câu báo gọi tên cột) |
| Chữ dài | đạt | tests/e2e-db/nap-tep-cot-la.spec.ts (không chữ nào tràn chỗ ở 1024 và 1440) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | đạt | tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts (sàn thêm trường cùng tên khi tệp đang mở, dòng ghi tên còn trống kế tiếp) |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
