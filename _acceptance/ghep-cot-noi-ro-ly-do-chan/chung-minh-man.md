# Chứng minh màn — ghep-cot-noi-ro-ly-do-chan

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn luồng năm bước và bảng bốn cột của NT-B | không bỏ gì | hàng này chỉ thêm dòng «Chặn» vào bảng đã có |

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

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`) và ở NT-B
(`_acceptance/nap-tep-ghep-cot-theo-chuan/chung-minh-man.md`). Dòng dưới nêu bài đo phần hàng này thêm: dòng «Chặn» của
bước Ghép cột và câu báo ở bước Xem trước.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/nhap-tep-ghep-cot.test.ts (ca 13: không ghép được mã thì chặn «không có cột mã căn») |
| Không có dòng nào khớp | không áp | bảng bốn cột không có ô lọc: nó liệt mọi cột của tệp |
| Lỗi | đạt | tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx (ca 4, 5, 9: cột bị từ chối hiện dòng «Chặn» có lý do và lối đi tiếp) |
| Một phần hỏng | đạt | tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx (ca 7: còn cột chặn thì Áp không mở lần nhập, câu báo gọi tên cột) |
| Chữ dài | đạt | tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts (ca 3b: tên 40 ký tự, không ô nào tràn chữ ở 1024) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | đạt | tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts (ca 3: sàn thêm trường cùng tên khi tệp đang mở, dòng mời «Giữ với tên …») |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |
