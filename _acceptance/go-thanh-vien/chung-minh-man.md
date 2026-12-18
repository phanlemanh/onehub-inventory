# Chứng minh màn — go-thanh-vien

Hai màn của hàng 18c. Thành viên là màn mẫu của họ Danh sách khung, nên đi lối màn mẫu mới; Bàn giao theo mẫu của
members. Hàng này không đổi khuôn của màn nào: Thành viên gom việc của mỗi dòng vào một nút «…» (chủ kho chọn lối B), thêm mục
«Gỡ khỏi sàn» trên dòng người đã khoá và một hộp xác nhận; Bàn giao chỉ bớt dòng của người đã gỡ.

## Màn members

### Từ Quỹ hàng

| Trang                                          | Khối Quỹ hàng đã chọn                      | Giữ                                                    | Bỏ                                          | Vì sao                                                                                                         |
| ---------------------------------------------- | ------------------------------------------ | ------------------------------------------------------ | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8 (đích của màn Người dùng) | trọn màn Thành viên, thêm «Gỡ khỏi sàn» trên dòng đã khoá | xoá hẳn dòng người dùng như Quỹ hàng làm    | Quỹ hàng gỡ người bằng xoá; chủ kho chọn gỡ giữ tên trên lịch sử và chỉ gỡ người đã khoá, đã bàn giao (Hỏi-1, Hỏi-2) |

### Họ

| Họ đề xuất | Lối         | Vì sao                                                                                                          |
| ---------- | ----------- | --------------------------------------------------------------------------------------------------------------- |
| list-frame | màn mẫu mới | màn mẫu của họ Danh sách khung (design/patterns/danh-sach-khung.md); hàng này thêm một việc trên dòng, không đổi khuôn |

### Ứng viên ReUI

Không chọn khối mới: màn giữ khuôn đã chọn ở hàng 9b; hai ứng viên là bản đã so ở hồ sơ thanh-vien-chon-tu-reui.

| Cho | Ứng viên         | Ảnh                                | Chọn |
| --- | ---------------- | ---------------------------------- | ---- |
| màn | solution-users-8 | evidence/reui/solution-users-8.png | x    |
| màn | solution-users-1 | evidence/reui/solution-users-1.png |      |

### Ma trận trạng thái

Màn giữ các trạng thái hàng 9b, 1y và 18a đã đo. Hàng này gom việc của dòng vào «…», thêm hộp Gỡ và đo lại các trạng thái
chạm tới chúng.

| Trạng thái | Kết quả | Căn cứ |
| --- | --- | --- |
| Chờ tải | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai, ST-members-loading); hộp Gỡ đang gửi hiện «Đang gỡ…», nút khoá (remove-dialog.test.tsx trong thư mục màn Thành viên) |
| Trống | không áp | Người vào được màn là thành viên của sàn, nên danh sách luôn có ít nhất chính người ấy |
| Không có dòng nào khớp | không áp | Màn không có ô tìm hay lọc (họ Danh sách khung, design/patterns/danh-sach-khung.md) |
| Lỗi | đạt | tests/e2e-db/thanh-vien.spec.ts (ST-members-error, «Thử lại»); tests/e2e-db/go-thanh-vien.spec.ts (loi-go-tren-hop: lời từ chối của hộp Gỡ hiện thành câu dưới hộp); remove-dialog.test.tsx (mất mạng thì hộp giữ nguyên, nút «Thử lại») |
| Một phần hỏng | không áp | Một lần đọc trả cả danh sách hoặc lỗi; không có phần nào tải riêng |
| Chữ dài | đạt | tests/e2e-db/thanh-vien.spec.ts (chin-trang-thai và cot-thang-hang, tên dài cắt gọn); ở khổ hẹp «…» đứng cùng dòng tên (tests/framed-list.test.tsx) |
| Không đủ quyền | đạt | tests/e2e-db/go-thanh-vien.spec.ts (nut-go-theo-vai: vai khác Quản trị sàn không thấy «…» hay «Gỡ khỏi sàn»); tests/e2e-db/may-giu-nut.spec.ts (hop Go duoc di qua) |
| Xung đột khi lưu | đạt | Người còn căn hay khách: hộp nói «Nhờ Trưởng nhóm bàn giao trước», chỉ còn «Thôi» (tests/e2e-db/go-thanh-vien.spec.ts loi-go-tren-hop, ảnh go-con-giu); người vừa được người khác gỡ hay mở khoá: câu «Đóng hộp để thấy dòng mới» (remove-dialog.test.tsx) |
| Phiên hết hạn | đạt | tests/e2e-db/members.spec.ts (khong-du-quyen: không phiên thì về trang đăng nhập với lối quay lại) |
| Mất mạng khi lưu | đạt | tests/e2e-db/go-thanh-vien.spec.ts (go-tren-man-thanh-vien: yêu cầu gỡ bị chặn mạng thì hộp giữ mở với «Thử lại»; bấm hai lần chỉ gửi một lần); remove-dialog.test.tsx: câu lỗi chung |
| Link hết hạn | không áp | Trạng thái của trang khách; Thành viên là màn nội bộ |

### Khối

Hàng này dùng nút «…» của dòng có sẵn trong kho (RowActions, như Liên hệ) thay cho các nút chữ; mọi khối đã có trong kho.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| FramedList | trong-kho | | | | |
| RowActions | trong-kho | | | | |
| FormDialog | trong-kho | | | | |
| Badge | trong-kho | | | | |

## Màn handover

### Từ Quỹ hàng

| Trang                                          | Khối Quỹ hàng đã chọn | Giữ                                                | Bỏ                                       | Vì sao                                                                                              |
| ---------------------------------------------- | --------------------- | -------------------------------------------------- | ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| docs/tri-thuc/wiki/chu-de/nguoi-dung-va-vai.md | solution-users-8      | danh sách khung một dòng một người, việc trên dòng | dòng của người đã gỡ và hoàn tác sau gỡ | Quỹ hàng không có màn bàn giao; người đã gỡ không còn gì để bàn giao và không được nhận lại căn, khách |

### Họ

| Họ đề xuất | Lối      | Vì sao                                                                                |
| ---------- | -------- | ------------------------------------------------------------------------------------- |
| list-frame | theo mẫu | màn đã dựng ở hàng 18a theo màn mẫu members; hàng này chỉ bớt dòng, không đổi khuôn |

### Ảnh cạnh màn mẫu

Ca axe-go-sang-toi (E15) chụp cả hai màn trên cùng một sàn: một Quản trị sàn, một Trưởng nhóm, hai Đầu chủ đã khoá (một
không giữ gì và đã gỡ, một còn giữ 2 căn 1 khách), một Đầu khách. Màn mẫu chụp lúc mở màn, trước khi gỡ.

| Khổ | Màn này | Màn mẫu | Dữ liệu |
| --- | --- | --- | --- |
| 360 | evidence/ban-giao-sau-go-360-sang.png | evidence/thanh-vien-360-sang.png | [Sàn axe-go] Trưởng nhóm sau khi gỡ một Đầu chủ đã khoá; một Đầu chủ đã khoá còn giữ 2 căn 1 khách, sáng |
| 414 | evidence/ban-giao-sau-go-414-sang.png | evidence/thanh-vien-414-sang.png | [Sàn axe-go] Trưởng nhóm sau khi gỡ một Đầu chủ đã khoá; một Đầu chủ đã khoá còn giữ 2 căn 1 khách, sáng |
| 1024 | evidence/ban-giao-sau-go-1024-sang.png | evidence/thanh-vien-1024-sang.png | [Sàn axe-go] Trưởng nhóm sau khi gỡ một Đầu chủ đã khoá; một Đầu chủ đã khoá còn giữ 2 căn 1 khách, sáng |
| 1440 | evidence/ban-giao-sau-go-1440-sang.png | evidence/thanh-vien-1440-sang.png | [Sàn axe-go] Trưởng nhóm sau khi gỡ một Đầu chủ đã khoá; một Đầu chủ đã khoá còn giữ 2 căn 1 khách, sáng |

### Mặt so

| Mặt | Kết quả | Căn cứ |
| --- | --- | --- |
| Khung và bố cục | giống | ảnh 1024: khung viền tròn có đầu khung tên và câu đếm, dòng trong khung, cột Cài đặt bên trái như Thành viên |
| Dòng và cột thẳng hàng | khác — có lý do | Chữ cái đầu, tên, dòng phụ bên trái và nhãn dưới tên như nhau; việc của dòng cùng ở mép phải, nhưng «…» của Thành viên đứng ngang tên (đặt ở hàng này để ba việc vừa khổ 360: src/components/candidate/framed-list.tsx, wiki/decisions/0090) còn nút «Bàn giao» vẫn ở dòng nhãn như hàng 18a dựng (_acceptance/khoa-nguoi-ban-giao/chung-minh-man.md) |
| Việc trên dòng | khác — có lý do | Thành viên gom việc của dòng vào một «…» (chủ kho chọn lối B ở hàng này, wiki/decisions/0090); Bàn giao giữ một nút «Bàn giao» vì dòng chỉ có một việc (_acceptance/khoa-nguoi-ban-giao/chung-minh-man.md) |
| Hộp mở từ màn | giống | ảnh 1440: hàng này không đổi hộp Bàn giao; hộp Gỡ cùng khuôn hộp Khoá (evidence/thanh-vien-go-hop-1440-sang.png) |
| Trạng thái tải, lỗi, không đủ quyền | khác — có lý do | tests/e2e-db/go-thanh-vien.spec.ts (ban-giao-sau-go: người đã gỡ không còn dòng, màn rỗng có câu); tests/e2e-db/khoa-ban-giao.spec.ts (nut-theo-vai: vai không có quyền nhận trang «Không đủ quyền» của máy chủ) |
| Chữ và nhãn | giống | ảnh 1440: đầu trang «Cài đặt › Bàn giao» như «Cài đặt › Thành viên»; nhãn «Đã khoá» cùng chữ, cùng kiểu trên hai màn |
| Quyền theo vai | khác — có lý do | tests/e2e-db/khoa-ban-giao.spec.ts (nut-theo-vai: chỉ Trưởng nhóm mở được Bàn giao; Thành viên mở cho Quản trị sàn) — wiki/decisions/0083 |
| Điện thoại | giống | ảnh 360: cùng khung một cột, việc cuối dòng vẫn trong màn, trang không cuộn ngang |

### Khối

Màn không đổi khối; người đã gỡ chỉ không còn dòng.

| Khối | Bậc | Đã tra | Ứng viên gần nhất | Vì sao không dùng | Cách |
| --- | --- | --- | --- | --- | --- |
| PageHeader | trong-kho | | | | |
| FramedList | trong-kho | | | | |
| Badge | trong-kho | | | | |
| FormDialog | trong-kho | | | | |
