# Chứng minh màn — khoa-nguoi-ban-giao

Hai màn của hàng 18a. Thành viên là màn mẫu của họ Danh sách khung, nên đi lối màn mẫu mới. Bàn giao đã có dòng
`family: list-frame`, `status: planned` trong sổ màn, nên đi lối theo mẫu của members. Mục `### Hướng` dưới đây giữ để
so hai hướng ở Gate 1.5 cùng bản bấm được (chủ kho chọn A).

## Màn members

### Từ Quỹ hàng

| Trang                                          | Khối Quỹ hàng đã chọn                      | Giữ                                         | Bỏ                             | Vì sao                                                                                    |
| ---------------------------------------------- | ------------------------------------------ | ------------------------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8 (đích của màn Người dùng) | trọn màn Thành viên, thêm Khoá và Mở khoá   | xoá người khỏi sàn (về hàng 18c) | Quỹ hàng gỡ người bằng xoá; chủ kho chọn khoá giữ lịch sử, gỡ hẳn tách sang hàng 18c (Hỏi-1) |

### Họ

| Họ đề xuất | Lối         | Vì sao                                                                                                   |
| ---------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| list-frame | màn mẫu mới | màn mẫu của họ Danh sách khung (design/patterns/danh-sach-khung.md); hàng này thêm việc trên dòng, không đổi khuôn |

### Ứng viên ReUI

Không chọn khối mới: màn giữ khuôn đã chọn ở hàng 9b; hai ứng viên là bản đã so ở hồ sơ thanh-vien-chon-tu-reui.

| Cho | Ứng viên         | Ảnh                                | Chọn |
| --- | ---------------- | ---------------------------------- | ---- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x    |
| màn | solution-users-1 | evidence/reui/solution-users-1.png |      |

### Ma trận trạng thái

Màn giữ các trạng thái hàng 9b và 1y đã đo. Hàng này thêm việc Khoá, Mở khoá trên dòng và đo lại hai trạng thái chạm tới chúng.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai, ST-members-loading) |
| Trống | không áp | Người vào được màn là thành viên của sàn, nên danh sách luôn có ít nhất chính người ấy |
| Không có dòng nào khớp | không áp | Màn không có ô tìm hay lọc (họ Danh sách khung, design/patterns/danh-sach-khung.md) |
| Lỗi | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai, ST-members-error, «Thử lại»); tests/e2e-db/khoa-ban-giao.spec.ts (loi-khoa-tren-hop: lời từ chối của hộp Khoá hiện thành câu dưới hộp) |
| Một phần hỏng | không áp | Một lần đọc trả cả danh sách hoặc lỗi; không có phần nào tải riêng |
| Chữ dài | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai và cot-thang-hang, tên dài cắt gọn) |
| Không đủ quyền | đạt | tests/e2e-db/mot-cho-cai-dat.spec.ts (AC-3); tests/e2e-db/khoa-ban-giao.spec.ts (nut-theo-vai: ba vai không phải Quản trị sàn không thấy Khoá hay Mở khoá) |
| Xung đột khi lưu | không áp | Khoá ghi một dòng một lần; luật còn ít nhất một Quản trị sàn chưa khoá do máy chủ chặn (tests/db/khoa-ban-giao.db.test.ts, bien-khoa; tests/e2e-db/khoa-ban-giao.spec.ts, loi-khoa-tren-hop) |
| Phiên hết hạn | đạt | tests/e2e-db/members.spec.ts (khong-du-quyen: không phiên thì về trang đăng nhập với lối quay lại) |
| Mất mạng khi lưu | không áp | Ngoại tuyến là việc sau MVP; gửi hỏng vì mạng đi đường lỗi gửi của hộp, giữ hộp mở |
| Link hết hạn | không áp | Trạng thái của trang khách; Thành viên là màn nội bộ |

### Khối

Hàng này thêm hộp Khoá, Mở khoá và nhãn «Đã khoá» trên dòng; mọi khối đã có trong kho.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FramedList | trong-kho | | | | |
| FormDialog | trong-kho | | | | |
| Badge | trong-kho | | | | |
| Button | trong-kho | | | | |

## Màn handover

### Từ Quỹ hàng

| Trang                                          | Khối Quỹ hàng đã chọn | Giữ                                       | Bỏ                                     | Vì sao                                                                                   |
| ---------------------------------------------- | --------------------- | ----------------------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8      | danh sách khung một dòng một người, việc trên dòng | gán lại từng bản ghi theo tay ở màn Người dùng | Quỹ hàng không có màn bàn giao; bàn giao trọn một lần, hoàn tác được (Hỏi-2, Hỏi-3 của Cổng Phạm vi) |

### Họ

| Họ đề xuất | Lối      | Vì sao                                                                                                   |
| ---------- | -------- | -------------------------------------------------------------------------------------------------------- |
| list-frame | theo mẫu | danh sách ngắn, việc trên dòng mở hộp — đúng họ Danh sách khung có màn mẫu members (hướng A, chờ Gate 1.5) |

### Hướng

| Hướng                          | Ảnh                                    | Động cơ                                                                                 | Đánh đổi                                                                                       | Chọn |
| ------------------------------ | -------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ---- |
| A — màn riêng Cài đặt › Bàn giao | evidence/huong/a-man-rieng.png         | Trưởng nhóm thấy ngay ai còn giữ căn hay khách, kể cả người đã bàn giao còn hoàn tác được | thêm một chỗ trong cột hai của Cài đặt; Trưởng nhóm không vào màn Thành viên vẫn làm được        | x    |
| B — bàn giao trên màn Thành viên | evidence/huong/b-tren-man-thanh-vien.png | không thêm màn: hộp Bàn giao mở từ dòng người đã khoá trên màn Thành viên                | Trưởng nhóm phải được vào màn Thành viên; danh sách lẫn người đang làm, khó thấy ai còn chờ và chỗ hoàn tác |      |

### Ứng viên ReUI

| Cho | Ứng viên         | Ảnh                                | Chọn |
| --- | ---------------- | ---------------------------------- | ---- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x    |
| màn | solution-users-1 | evidence/reui/solution-users-1.png |      |

### Ảnh cạnh màn mẫu

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/handover-360.png | evidence/members-360.png | [Sàn canh] một Quản trị sàn kiêm Trưởng nhóm, một Đầu chủ đã khoá giữ 2 căn 1 khách, sáng |
| 414 | evidence/handover-414.png | evidence/members-414.png | [Sàn canh] một Quản trị sàn kiêm Trưởng nhóm, một Đầu chủ đã khoá giữ 2 căn 1 khách, sáng |
| 1024 | evidence/handover-1024.png | evidence/members-1024.png | [Sàn canh] một Quản trị sàn kiêm Trưởng nhóm, một Đầu chủ đã khoá giữ 2 căn 1 khách, sáng |
| 1440 | evidence/handover-1440.png | evidence/members-1440.png | [Sàn canh] một Quản trị sàn kiêm Trưởng nhóm, một Đầu chủ đã khoá giữ 2 căn 1 khách, sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1024: khung viền tròn có đầu khung tên và câu đếm, dòng trong khung, cột Cài đặt bên trái như Thành viên |
| Dòng và cột thẳng hàng | giống | ảnh 1024: chữ cái đầu, tên, dòng phụ bên trái; nhãn dưới tên; nút cuối dòng thẳng cột với Đổi vai, Khoá của Thành viên |
| Việc trên dòng | giống | ảnh 1024: một nút «Bàn giao» cuối dòng, cùng cỡ và kiểu với «Khoá» trên dòng Thành viên |
| Hộp mở từ màn | giống | ảnh 1440: hộp Bàn giao mở từ nút trên dòng, cùng khuôn hộp với hộp Khoá (evidence/ban-giao-1440-sang.png, evidence/thanh-vien-khoa-1440-sang.png) |
| Trạng thái tải, lỗi, không đủ quyền | khác — có lý do | tests/e2e-db/khoa-ban-giao.spec.ts (axe-sang-toi: màn rỗng có câu, không nút; nut-theo-vai: vai không có listHandovers nhận trang «Không đủ quyền» của máy chủ, không phải trạng thái trong khung như Thành viên) |
| Chữ và nhãn | giống | ảnh 1440: đầu trang «Cài đặt › Bàn giao» như «Cài đặt › Thành viên»; nhãn «Đã khoá» cùng chữ, cùng kiểu trên hai màn |
| Quyền theo vai | khác — có lý do | tests/e2e-db/khoa-ban-giao.spec.ts (nut-theo-vai: chỉ Trưởng nhóm thấy mục và mở được màn; Thành viên mở cho Quản trị sàn) — wiki/decisions/0081 |
| Điện thoại | giống | ảnh 360: cùng khung một cột, nút cuối dòng vẫn trong màn, trang không cuộn ngang |

### Khối

Mọi khối đã có trong kho; màn không thêm khối mới.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| PageHeader | trong-kho | | | | |
| FramedList | trong-kho | | | | |
| Badge | trong-kho | | | | |
| FormDialog | trong-kho | | | | |
| Field | trong-kho | | | | |
| Select | trong-kho | | | | |
| Button | trong-kho | | | | |
