# Chứng minh màn — nap-tep-trang-thai-da-giao-dich

Hai màn: `nhap-tep`, nơi đổi hai câu hỏi, và `inventory`, nơi lịch sử của căn có thêm một dòng chữ. Không màn nào đổi khuôn.

## Màn nhap-tep

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nhap-excel.md | luồng năm bước của hàng 11 | trọn năm bước và bước Giá trị và mã | ô gõ ở nhóm «Đã bán», câu mỗi dòng của Ngừng hẳn | hàng này chỉ đổi cách trả lời hai loại câu hỏi |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| luong-nhieu-buoc | màn mẫu mới | màn này là màn mẫu của họ Luồng nhiều bước (`design/patterns/luong-nhieu-buoc.md` ghi `Màn: nhap-tep`) |

### Ứng viên ReUI

Không chọn lại khối màn: khung vẫn là khối chủ kho chọn ở hàng 11. Hai ảnh là hai bản đã so ở hàng ấy.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-crm-6 | evidence/reui/solution-crm-6.png | x |
| màn | onboarding-2 | evidence/reui/onboarding-2.png | |

### Ma trận trạng thái

Màn đã qua ma trận ở hàng 11 (`_acceptance/nhap-excel/chung-minh-man.md`). Dòng dưới nêu bài đo phần hàng này thêm: nhóm chữ
đã giao dịch và hộp hỏi lý do ở bước Giá trị và mã.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhap-tep-qua-nhieu-dong-man.test.tsx |
| Trống | đạt | tests/nap-tep-trang-thai-da-giao-dich.test.tsx (AC-3, AC-4: ô không nói gì thì không có hộp nào) |
| Không có dòng nào khớp | không áp | hai loại hộp không có ô lọc |
| Lỗi | đạt | tests/nap-tep-trang-thai-da-giao-dich.test.tsx (at the door: lý do lạ bị từ chối) |
| Một phần hỏng | đạt | tests/nap-tep-trang-thai-da-giao-dich.test.tsx (AC-1: trả lời một hộp thì hộp kia vẫn hỏi) |
| Chữ dài | đạt | tests/e2e-db/nhap-tep-tach-o.spec.ts (ảnh bước ở bốn khổ; dưới 768 px không gì tràn khỏi hộp) |
| Không đủ quyền | đạt | tests/mot-cho-cai-dat.test.ts (ma trận: Nạp tệp chỉ hiện với vai có importListings) |
| Xung đột khi lưu | không áp | câu trả lời chỉ ghi khi Áp dụng, qua cửa nhập đã có |
| Phiên hết hạn | không áp | bài của khung App Shell; màn không giữ bản nào trên máy |
| Mất mạng khi lưu | đạt | tests/e2e-db/nhap-excel.spec.ts |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

Hộp hỏi lý do và hộp «không đặt được» là hộp câu hỏi có sẵn của bước này, ghép từ nút và ô nhập của kho.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |
| Input | trong-kho | | | | |
| ImportWizard | trong-kho | `design/intake.yaml` — dòng ImportWizard (nguồn solution-crm-6, hồ sơ nhap-excel, duyệt 17/11) | | | |

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | lịch sử của căn ở cuối hồ sơ | trọn danh sách việc, thứ tự và chữ | không bỏ gì | dòng tạo lần chào có thêm chữ trạng thái của tệp |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md`); hàng này không đổi khuôn, chỉ thêm một dòng chữ trong hồ sơ |

### Ứng viên ReUI

Không thêm khối nào ở màn này. Hai ảnh là hai bản đã so ở hàng DT-6 cho khối gợi ý của cùng màn.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | autocomplete | evidence/reui/autocomplete.png | x |
| màn | c-combobox-6 | evidence/reui/c-combobox-6.png | |

### Ma trận trạng thái

Hàng này chỉ thêm một dòng chữ vào việc đầu tiên của lịch sử trong hồ sơ căn; các trạng thái của vùng giữ như hàng 10 và 3h
đã chứng minh (`_acceptance/tin-rao-giu-gia-tri-rieng/chung-minh-man.md`).

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | không đổi từ hàng 10: tests/e2e-db/bang-hang-that.spec.ts (nam-trang-thai) |
| Trống | đạt | src/modules/listings/ui/record-parts/history.test.tsx (an empty history says so); không có chữ gốc thì không thêm dòng |
| Không có dòng nào khớp | đạt | không đổi từ hàng 10: tests/e2e-db/bang-hang-that.spec.ts (nam-trang-thai, lọc không khớp) |
| Lỗi | đạt | src/modules/listings/ui/record-parts/history.test.tsx (a failed read says it and «Thử lại» reads again) |
| Một phần hỏng | đạt | tests/nap-tep-trang-thai-da-giao-dich.test.tsx (AC-3: giá trị không phải chữ thì không vẽ) |
| Chữ dài | đạt | tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts (AC-3: ô dài toàn chữ trạng thái được giữ trọn, không cắt) |
| Không đủ quyền | đạt | tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts (AC-3: bốn vai đọc được, sàn khác nhận 404) |
| Xung đột khi lưu | không áp | lịch sử chỉ để đọc |
| Phiên hết hạn | không áp | lịch sử chỉ để đọc; bài của khung App Shell |
| Mất mạng khi lưu | không áp | lịch sử chỉ để đọc |
| Link hết hạn | không áp | trạng thái của trang khách; Bảng hàng là màn nội bộ |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| DataRegion | trong-kho | | | | |
| RecordPanel | trong-kho | | | | |
