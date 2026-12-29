# Chứng minh màn — hom-nay-dung-khung-chung

Hàng này không vẽ màn mới và không đặt hướng mới. Nó đưa Hôm nay vào khung hồ sơ chung mà quyết định 0024 đã chọn, theo lời chủ kho ngày
27/12/2026: «Đưa Hôm nay về khung chung». Vì vậy không có bảng hướng để chọn. Ứng viên ReUI bên dưới ghi lại việc đã tra; khối làm tay duy nhất là
một mối nối, không có hình riêng.

36 ảnh trước và sau, ở 1440, 1024 và 390, sáng và tối, đã gửi chủ kho ngày 28/12. Ảnh của vòng chấm do phép đo E12 chụp lại trên bản được chấm.

## Màn today

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/hom-nay.md | một nút mỗi dòng, kết quả gọi một chạm, «nói trên điện thoại, ghi trên máy tính» có phím tắt | nút ở dòng mở thẳng chế độ gọi, phím H G B K dùng ngay, danh sách vẫn ở cạnh | «Không nghe máy» một chạm là xong | cuộc nào cũng vào lịch sử của căn, nên cuộc không ai nghe cũng chọn rồi lưu |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| home | màn mẫu mới | Hôm nay là màn mẫu của họ Trang chủ; hàng này sửa khe «cạnh khung» của họ cho đúng quyết định 0024 |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | |
| màn | solution-agents-2 | evidence/reui/solution-agents-2.png | |
| ListRecord | sheet-9 | evidence/reui/sheet-9.png | |
| ListRecord | solution-crm-3 | evidence/reui/solution-crm-3.png | |
| ListRecord | app-shell-20 | evidence/reui/app-shell-20.png | |

Hai ứng viên của màn là của hồ sơ `hom-nay`, ảnh chép từ hồ sơ `nhan-chu-nha-tu-hom-nay`; hàng này không chọn lại khung danh sách. `ListRecord`
không theo ứng viên nào: khung hồ sơ của kho (`RecordPanel`) đã lấy từ `sheet-9` ở hồ sơ `ho-so-can`, chủ kho duyệt ngày 12/11/2026. Cái còn
thiếu là chỗ nối, không phải một khung nữa.

### Ma trận trạng thái

Các trạng thái của danh sách là của hồ sơ `hom-nay`, của ô nhắn là của hồ sơ `nhan-chu-nha-tu-hom-nay`. Bảng này nói về phần hàng này đổi: hồ sơ
và ô nhắn đứng trong khung chung, cạnh danh sách.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/nhan-chu-nha-ngan.test.tsx (while it is being read: khung chờ của ô nhắn); hồ sơ mở ngay bằng thứ trang đã mang, không có lúc chờ (tests/hom-nay-dung-khung-chung/today-record.test.tsx, opens the unit's own record in its call mode) |
| Trống | đạt | tests/hom-nay-dung-khung-chung/today-record.test.tsx (after the last row's call: hết việc thì khung đóng, tiêu điểm về đầu trang); tests/hom-nay-dung-khung-chung/today-message.test.tsx (with no unit left on Today) |
| Không có dòng nào khớp | không áp | Hôm nay không có ô tìm hay bộ lọc |
| Lỗi | đạt | tests/hom-nay-dung-khung-chung/record-unread.test.tsx (where it did not read: khung vẫn mở, vẫn ghi và lưu được cuộc gọi, một câu và nút «Thử lại») |
| Một phần hỏng | đạt | tests/hom-nay-dung-khung-chung/today-data.test.ts (where the inventory cannot be read: danh sách vẫn dùng được); tests/hom-nay-dung-khung-chung/record-unread.test.tsx (a whole record in use stays whole when a later reading brings the list alone) |
| Chữ dài | đạt | tests/e2e/hom-nay-dung-khung-chung.spec.ts (khung rộng 320 và ngăn đáy ở chữ 200 %: không chữ nào ra ngoài nút hay ngoài màn) |
| Không đủ quyền | đạt | tests/hom-nay-dung-khung-chung/today-record.test.tsx (no record of a unit the person's own reading of the inventory does not have); tests/hom-nay-dung-khung-chung/record-stays.test.tsx (says why, draws nothing of the unit, and leaves what was typed to be copied) |
| Xung đột khi lưu | đạt | tests/ghi-cuoc-goi-man.test.tsx (loi-luu-6-o: người khác vừa sửa thì nói rõ, khung còn mở, chữ còn nguyên) |
| Phiên hết hạn | đạt | tests/ghi-cuoc-goi-man.test.tsx (loi-luu-6-o: hết phiên thì nói rõ, chữ còn nguyên) |
| Mất mạng khi lưu | đạt | tests/ghi-cuoc-goi-man.test.tsx (loi-luu-6-o và luu-lai-mot-lan: chữ còn nguyên, lưu lại vẫn là một cuộc) |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| ListRecord | ve-tay | list detail panel; record panel beside list; master detail; details sheet list | sheet-9 | mỗi khối ReUI tự mang một khung riêng gắn liền với lưới hay danh sách mẫu của nó; dùng một khối là có khung thứ hai, trái quyết định 0024 | nối RecordPanel với một danh sách không phải lưới: thứ tự các dòng, địa chỉ, câu hỏi trước khi bỏ chữ, tiêu điểm; không vẽ gì |
| RecordPanel | trong-kho | | | | khung hồ sơ chung, dùng nguyên |
| FramedList | trong-kho | | | | khung danh sách có sẵn của Hôm nay |
| BottomSheet | trong-kho | | | | ngăn đáy của điện thoại; gỡ cạnh phải, thêm trần cao |
| PaneState | trong-kho | | | | câu và khung chờ của ô nhắn |
| InputGroup | trong-kho | | | | ô viết của Hộp thư, dùng lại nguyên |
| Button | trong-kho | | | | «Ghi cuộc gọi», «Nhắn», «Lưu cuộc gọi», «Thử lại» |

## Màn inventory

Hai chỗ đổi: chế độ gọi mở trong khung hồ sơ cả khi vùng làm việc dưới 800, và rời trang lúc đang gõ thì hỏi trước. Không khối mới, không câu mới.

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/hom-nay.md | màn cuộc gọi chính ở máy tính, có phím tắt | chế độ gọi trong hồ sơ, phím tắt như cũ | ngăn kết quả riêng ở vùng dưới 800 | một việc một khung, ở mọi bề rộng của máy tính |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng này chỉ đổi chỗ mở chế độ gọi và câu hỏi khi rời trang |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4, ảnh chép từ hồ sơ `nhan-chu-nha-tu-hom-nay`.

### Ma trận trạng thái

Đo trên chế độ gọi ở vùng dưới 800 và trên câu hỏi khi rời trang. Các trạng thái của lưới và của hồ sơ là của hàng 4 và hàng 10, không đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | không áp | chế độ gọi mở từ một hồ sơ đã đọc xong; hàng này không đổi cách tải |
| Trống | không áp | không có căn thì không có hồ sơ nào để ghi cuộc gọi |
| Không có dòng nào khớp | không áp | hàng này không đổi bộ lọc hay ô tìm của lưới; hồ sơ đóng khi đổi bộ lọc là hàng riêng, ghi ở mục Out of scope của hợp đồng |
| Lỗi | không áp | hồ sơ không đọc được thì không có nút ghi cuộc gọi, như cũ |
| Một phần hỏng | đạt | tests/ghi-cuoc-goi-man.test.tsx (bang-phi-cho-va-loi: chưa đọc được bảng phí thì phần còn lại vẫn dùng được) |
| Chữ dài | đạt | tests/e2e/hom-nay-dung-khung-chung.spec.ts (khung rộng 320 ở vùng 656, 688, 700 và 799: không chữ nào ra ngoài nút) |
| Không đủ quyền | đạt | tests/ghi-cuoc-goi-man.test.tsx (nut-48-o: nút theo vai và trạng thái của căn) |
| Xung đột khi lưu | đạt | tests/ghi-cuoc-goi-man.test.tsx (loi-luu-6-o); tests/hom-nay-dung-khung-chung/narrow-call.test.tsx (two calls on their way: cuộc thứ ba so với giá gửi sau cùng) |
| Phiên hết hạn | đạt | tests/ghi-cuoc-goi-man.test.tsx (loi-luu-6-o: hết phiên thì nói rõ, chữ còn nguyên) |
| Mất mạng khi lưu | đạt | tests/hom-nay-dung-khung-chung/narrow-call.test.tsx (a call: locked for as long as it takes) |
| Link hết hạn | không áp | chỉ trang khách có link |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| RecordPanel | trong-kho | | | | khung hồ sơ chung; chế độ gọi mở trong khung ở mọi bề rộng từ 768 |
| BottomSheet | trong-kho | | | | ngăn đáy của điện thoại, thêm trần cao |
| Button | trong-kho | | | | nút ở đáy hồ sơ, như cũ |
