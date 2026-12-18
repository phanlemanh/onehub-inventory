# Chứng minh màn — nhan-can-va-doi-nguoi-giu

Hàng 18d không thêm màn: thêm nút «Nhận căn» ở đáy hồ sơ căn đang mở chưa ai giữ (khe `record-footer`, cho người có
`claimListing`), mục «Đổi người giữ…» vào «…» đầu hồ sơ (khe `record-more`, trước «Xoá căn») và hộp đổi người giữ. Ảnh chụp
bằng `tests/e2e/nhan-can-doi-nguoi-giu.spec.ts` (sau cờ `NHAN_CAN_ANH`).

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | việc của cả căn nằm ở đầu hồ sơ căn; đáy hồ sơ là bước kế với một con người | «Nhận căn» là nút chính duy nhất ở đáy hồ sơ của căn chưa ai giữ; «Đổi người giữ…» là mục của «…» đầu hồ sơ | màn giao căn riêng, nhận nhiều căn một lần | khuôn hồ sơ căn (`design/patterns/ho-so-can.md`) đặt bước kế ở đáy và việc của cả bản ghi vào «…»; nhận nhiều căn và màn giao căn nằm ngoài phạm vi (Hỏi-7) |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới (`design/patterns/luoi.md` ghi `Màn: inventory`); hàng 18d thêm một nút, một mục và một hộp vào khuôn hồ sơ căn, không thêm màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/ghi-cuoc-goi/evidence/reui/`).
Nút và hộp ghép từ thành phần của kho (`Button`, `FormDialog`, `RecordField`, `Select`, `RowActions`).

### Ma trận trạng thái

Đo trên ba việc hàng 18d thêm vào hồ sơ căn: nút «Nhận căn», mục «Đổi người giữ…» và hộp của nó. Các trạng thái của lưới
và của hồ sơ là của các hàng trước, không đổi.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/listings/ui/record-parts/claim.test.tsx (one press sends once, reads «Đang lưu…» while it waits) |
| Trống | đạt | src/modules/listings/ui/record-parts/keeper-change.test.tsx (with no list agent at work, only nobody is offered and one line says why) |
| Không có dòng nào khớp | không áp | Hộp chỉ có một ô chọn, không ô lọc hay ô tìm |
| Lỗi | đạt | src/modules/listings/ui/record-parts/keeper-change.test.tsx (a box that cannot read the keeper says so and sends nothing; changeWords: every refusal in one line); src/modules/listings/ui/record-parts/claim.test.tsx (a refusal stays as one line under the button) |
| Một phần hỏng | không áp | Mỗi việc là một lần ghi; hộp đọc người giữ và danh sách Đầu chủ cùng lúc, hỏng một bên thì nói không đọc được, không vẽ nửa hộp |
| Chữ dài | đạt | tests/e2e/nhan-can-doi-nguoi-giu.spec.ts (bon-kho-sang-toi: nút và hộp không cuộn ngang, không chữ bị cắt ở 360, 414, 1024, 1440, sáng và tối) |
| Không đủ quyền | đạt | src/modules/listings/ui/record-parts/claim.test.tsx (who gets the claim button); src/modules/listings/ui/record-parts/keeper-change.test.tsx (a session without changeListAgent never sees the box); tests/e2e-db/nhan-can-doi-nguoi-giu.spec.ts (nut-theo-vai) |
| Xung đột khi lưu | đạt | src/modules/listings/ui/record-parts/keeper-change.test.tsx (a keeper changed meanwhile is said in the box, which stays open); src/modules/listings/ui/record-parts/claim.test.tsx (a unit claimed a moment before says who) |
| Phiên hết hạn | đạt | src/modules/listings/ui/record-parts/claim.test.tsx (claimOverHttp: 401 is expired); src/modules/listings/ui/record-parts/keeper-change.test.tsx (changeOverHttp: 401 is expired) |
| Mất mạng khi lưu | đạt | src/modules/listings/ui/record-parts/claim.test.tsx (a refusal stays as one line under the button: offline; a network that throws is offline) |
| Link hết hạn | không áp | Chỉ có ở trang khách |

### Khối

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| Button | trong-kho | | | | nút chính «Nhận căn» ở khe `record-footer`, đúng một nút như mọi đáy hồ sơ |
| RowActions | trong-kho | | | | «Đổi người giữ…» là mục của «…» đầu hồ sơ, trước «Xoá căn» |
| FormDialog | trong-kho | | | | hộp đổi người giữ, tiêu điểm vào ô chọn, «Thôi» đóng không gửi |
| RecordField | trong-kho | | | | ô «Đầu chủ» trong hộp, như ô người giữ của bản nháp thêm căn |
| Select | trong-kho | | | | danh sách Đầu chủ đang làm, người đang giữ đánh dấu, mục «Chưa ai giữ» |
