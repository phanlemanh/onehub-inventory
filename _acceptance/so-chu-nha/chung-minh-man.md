# Chứng minh màn — so-chu-nha

Lối «màn mẫu mới» (họ Lưới, `design/patterns/luoi.md` ghi `Màn: inventory`, chính màn này). Hàng 13 thêm phần «Chủ nhà»
vào hồ sơ căn trong ngăn của Bảng hàng: danh sách chủ nhà với ba số cuối, «Ghi chủ nhà», «Hiện số» và «Gỡ khỏi căn»;
không thêm màn, không đổi lưới, khung ngăn hay vùng ảnh.

## Màn inventory

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/lien-he.md | số chủ nhà là tài sản của đầu chủ; chủ nhà là một liên hệ của sàn (ADR-0021 của Quỹ hàng) | một số một liên hệ trong sàn; số chủ chỉ đầu chủ giữ căn và trưởng nhóm thấy | mã hoá số ở mức trường (ADR-0013 của Quỹ hàng) | sổ bối cảnh chốt lưu dạng rõ ở MVP; số đủ chỉ ra qua «Hiện số» và mỗi lần mở để một dấu không mang số |
| docs/tri-thuc/wiki/chu-de/ho-so-can.md | phần chủ nhà trong hồ sơ căn; đầu khách không thấy phần chủ nhà | phần «Chủ nhà» trong thân hồ sơ, vai không có ô quyền không thấy gì | luật «một chủ một đầu chủ» khi đổi người giữ căn | hợp đồng để ngoài phạm vi (OOS), ghi lại cho hàng sau |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| grid | màn mẫu mới | Bảng hàng là màn mẫu của họ Lưới; hàng 13 chỉ thêm một phần vào thân hồ sơ căn trong ngăn của màn |

### Ứng viên ReUI

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | data-grid-editing-6 | evidence/reui/data-grid-editing-6.png | x |
| màn | data-grid-columns-3 | evidence/reui/data-grid-columns-3.png | |
| màn | data-grid-virtualization-1 | evidence/reui/data-grid-virtualization-1.png | |

Không chọn lại khối của màn: ba ứng viên và lựa chọn là của hàng 4 (ảnh chép từ `_acceptance/tin-rao-giu-gia-tri-rieng/evidence/reui/`,
nơi chúng được chép từ `_acceptance/sua-tren-o/`). Phần «Chủ nhà» không lấy khối ReUI nào: mọi khối đã có trong kho.
Chỗ đặt «Thôi» và «Lưu» của ba ô ghi là lời chủ kho ở Cổng Phạm vi (Hỏi-2, ảnh `anh/ghi-a-*.jpg`, `anh/ghi-b-*.jpg`).

### Ma trận trạng thái

Đo ở bốn khổ (bài trình duyệt chế độ mẫu, sáng và tối với bộ quét trợ năng), bằng bài kiểm của phần và của cửa
`/api/v1`, và trên Postgres của dãy. Các trạng thái của lưới và khung ngăn giữ như hàng 10 và 3h đã chứng minh; bảng dưới
nói phần «Chủ nhà».

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | src/modules/contacts/ui/owner-part.test.tsx (chờ tải: khung chờ của kho `PageSkeleton` trong phần, aria-busy, hiện sau 1 giây) |
| Trống | đạt | src/modules/contacts/ui/owner-part.test.tsx (đọc lỗi rồi «Thử lại» ra câu chưa có chủ nhà, kèm nút ghi cho người được ghi) |
| Không có dòng nào khớp | không áp | Phần «Chủ nhà» không có ô lọc; lọc của lưới giữ như hàng 10 |
| Lỗi | đạt | src/modules/contacts/ui/owner-part.test.tsx (đọc lỗi có «Thử lại»; lưu bị từ chối nói lý do một dòng); src/modules/contacts/owners-http.test.ts (dấu mở số ghi hỏng thì không trả số) |
| Một phần hỏng | đạt | src/modules/contacts/ui/owner-part.test.tsx (đọc lỗi: chỉ phần «Chủ nhà» nói hỏng, có «Thử lại»); tests/e2e/screens/screens.spec.ts (mot-phan-hong, không đổi từ hàng 10) |
| Chữ dài | đạt | tests/e2e/so-chu-nha.spec.ts (tên 100 ký tự: dòng không vỡ, «…» ở cuối dòng, bốn khổ) |
| Không đủ quyền | đạt | src/modules/contacts/ui/owner-part.test.tsx (Đầu khách, Quản trị sàn, căn người khác giữ: không vẽ gì, không hỏi máy chủ); src/modules/contacts/owners-http.test.ts (403); tests/db/so-chu-nha.db.test.ts |
| Xung đột khi lưu | đạt | src/modules/contacts/ui/owner-part.test.tsx (người này đã là chủ nhà của căn: nói một dòng, giữ chữ đã gõ); src/modules/contacts/owners-http.test.ts (409) |
| Phiên hết hạn | đạt | src/modules/contacts/ui/owner-door.test.ts (401 đọc là phiên hết hạn); src/modules/contacts/ui/owner-part.test.tsx (phiên hết hạn: mời đăng nhập lại, giữ chữ đã gõ) |
| Mất mạng khi lưu | đạt | src/modules/contacts/ui/owner-door.test.ts (mất mạng: không gửi gì); src/modules/contacts/ui/owner-part.test.tsx (mất mạng: nói chưa gửi, giữ chữ đã gõ) |
| Link hết hạn | không áp | Trạng thái của trang khách; Bảng hàng là màn nội bộ, và số chủ nhà không có đường ra trang khách (tests/so-chu-nha-ra-ngoai.test.ts) |

### Khối

Hàng 13 dựng phần «Chủ nhà» từ khối có sẵn: dòng chủ nhà là `RecordField` của thân hồ sơ, việc trên dòng («Hiện số»,
«Gỡ khỏi căn») là `RowActions` với hộp xác nhận của kho, quyền theo ô là `useActionPermission`, báo kết quả và «Hoàn tác»
là `notifyResult`. Khung chờ của phần là `PageSkeleton` của kho, như phần Thuế phí của màn cài đặt sàn
(`src/modules/company-config/ui/fee-part.tsx`); luật hành vi cấm phần tự dựng khung chờ từ `ui/skeleton`
(`tests/behavior-guard.test.ts`). Khuôn ấy có từ trước sổ nhập kho nên không có dòng nhập và không ghi vào bảng dưới. Nó
chưa vừa khít bố cục một phần nhỏ: nêu ở Cổng Bằng chứng, chủ kho quyết có nhận một khuôn chờ cho phần vào kho hay không.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| RecordPanel | trong-kho | | | | |
| RecordField | trong-kho | | | | |
| RowActions | trong-kho | | | | |
| Button | trong-kho | | | | |
| Input | trong-kho | | | | |
