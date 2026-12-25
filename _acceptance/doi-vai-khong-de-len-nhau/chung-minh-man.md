# Chứng minh màn — doi-vai-khong-de-len-nhau

Hàng này thêm một câu báo vào hộp «Đổi vai» đang có và nạp lại các ô chọn vai; không thêm màn, không thêm khối. Bản phác trên
màn thật mà chủ kho duyệt ngày 2026-12-25 ở `evidence/phac/` (hôm nay và đề xuất, 360 và 1440, sáng và tối).

## Màn members

### Từ Quỹ hàng

| Trang | Khối Quỹ hàng đã chọn | Giữ | Bỏ | Vì sao |
| --- | --- | --- | --- | --- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8 (đích của màn Người dùng) | trọn màn Thành viên và hộp «Đổi vai» như hôm nay | không bỏ gì | Hàng này chữa việc hai lần lưu đè nhau, không đổi cách bày màn |

### Họ

| Họ đề xuất | Lối | Vì sao |
| --- | --- | --- |
| list-frame | màn mẫu mới | màn mẫu của họ Danh sách khung (design/patterns/danh-sach-khung.md); hàng này chỉ thêm một câu báo trong hộp có sẵn |

### Ứng viên ReUI

Không chọn khối mới: màn giữ khuôn đã chọn ở hàng 9b; hai ứng viên là bản đã so ở hồ sơ thanh-vien-chon-tu-reui.

| Cho | Ứng viên | Ảnh | Chọn |
| --- | --- | --- | --- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x |
| màn | solution-users-1 | evidence/reui/solution-users-1.png | |

### Ma trận trạng thái

Màn giữ các trạng thái hàng 9b, 1y, 18a và 18c đã đo. Hàng này đo lại các trạng thái mà lần lưu của hộp «Đổi vai» chạm tới.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai, ST-members-loading); hộp mở lại trong lúc danh sách chưa đọc xong hiện bộ vai vừa lưu (tests/e2e-db/doi-vai-khong-de.spec.ts, doi-vai-danh-sach-cham) |
| Trống | không áp | Người vào được màn là thành viên của sàn, nên danh sách luôn có ít nhất chính người ấy |
| Không có dòng nào khớp | không áp | Màn không có ô tìm hay lọc (họ Danh sách khung, design/patterns/danh-sach-khung.md) |
| Lỗi | đạt | tests/e2e-db/thanh-vien.spec.ts (ST-members-error, «Thử lại»; ST-roles-last-admin); lời từ chối lạ hiện thành câu lỗi chung (roles-dialog.test.tsx trong thư mục màn Thành viên) |
| Một phần hỏng | không áp | Một lần đọc trả cả danh sách hoặc lỗi; không có phần nào tải riêng |
| Chữ dài | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai, ST-members-long); câu báo mới ở khổ 360 có ảnh evidence/doi-vai-360-sang.png |
| Không đủ quyền | đạt | tests/e2e-db/thanh-vien.spec.ts (ST-members-forbidden); người mất quyền trong lúc chờ nhận 403 (tests/db/doi-vai-khong-de.db.test.ts, mat-quyen-truoc-khoa) |
| Xung đột khi lưu | đạt | tests/e2e-db/doi-vai-khong-de.spec.ts (doi-vai-bi-tu-choi, doi-vai-thoi): hộp còn mở, nói vai vừa được người khác đổi, ô chọn hiện bộ vai mới, không ghi gì |
| Phiên hết hạn | đạt | tests/e2e-db/members.spec.ts (khong-du-quyen: không phiên thì về trang đăng nhập với lối quay lại) |
| Mất mạng khi lưu | đạt | roles-dialog.test.tsx trong thư mục màn Thành viên: hộp giữ mở với lựa chọn của người bấm, lần lưu sau gửi đúng yêu cầu cũ |
| Link hết hạn | không áp | Trạng thái của trang khách; Thành viên là màn nội bộ |

### Khối

Hàng này không thêm khối; câu báo dùng chỗ lỗi có sẵn của bộ ô chọn vai.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FramedList | trong-kho | | | | |
| RowActions | trong-kho | | | | |
| FormDialog | trong-kho | | | | |
| Badge | trong-kho | | | | |
