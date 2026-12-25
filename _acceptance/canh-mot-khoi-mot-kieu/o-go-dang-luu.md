# Mọi ô gõ của sản phẩm, xét lúc đang lưu

Viết ngày 26/12/2026, trước lượt chấm lại, theo luật L3 của `wiki/decisions/0056-luat-cham-bai-do.md`. Dáng lỗi: đã bấm lưu, máy
chủ chưa trả lời, ô vẫn nhận chữ hoặc lặng lẽ bỏ chữ; câu trả lời về thì phần gõ thêm mất mà không báo.

Tìm lại cả lớp: `node _acceptance/canh-mot-khoi-mot-kieu/rang/o-go.mjs --liet-ke`. Lệnh in từng ô, dòng mã và thứ đang khoá nó; đỏ khi
bảng này thiếu hay thừa ô ở tệp nào. Số ô khớp với số của E5: **58 ô gõ trong 30 tệp**. Lệnh chỉ đếm và in thứ khoá ô; cột xếp loại do
đọc mã từng ô mà ghi.

| Xếp loại | Số ô |
| --- | --- |
| Hàng này sửa: khoá lại lúc đang lưu | 18, thêm ô Dự án của phần sửa căn |
| Đã an toàn từ trước | 15, thêm ô Dự án của bản nháp căn (2 nơi) |
| Không có lúc đang lưu | 11, thêm ô Dự án của Nạp tệp |
| **Có sẵn trên `main`, chờ chủ kho quyết** | **13, thêm ô Dự án của 2 hộp: 15** |
| Ô Dự án dùng chung, xếp theo nơi dùng ở bảng dưới | 1 |

## Hàng này sửa

Ô khoá bằng `readOnly`, con trỏ ở nguyên chỗ; lưu hỏng thì mở lại với đủ chữ. Ô chọn và ô đánh dấu ở các nơi này khoá cùng cách. Mỗi nơi
có ca lưu chậm, lưu hỏng, mất mạng và lưu xong trên trang thật (E2).

| Tệp | Số ô | Nơi người dùng gặp |
| --- | --- | --- |
| `src/modules/listings/ui/listing-record-edit.tsx` | 1 | sửa căn: một khối vẽ mọi ô chữ và số |
| `src/modules/listings/ui/record-parts/call-mode.tsx` | 4 | ghi cuộc gọi, màn rộng: giá, giá chốt, ngày chốt, ghi chú |
| `src/modules/listings/ui/record-parts/call-calc.tsx` | 3 | ghi cuộc gọi, màn rộng: phần tính phí |
| `src/modules/listings/ui/record-parts/call-missing.tsx` | 1 | ghi cuộc gọi, màn rộng: ghi phần còn thiếu |
| `src/modules/listings/ui/record-parts/floor-field.tsx` | 1 | ghi cuộc gọi, màn rộng: giá sàn |
| `src/modules/listings/ui/record-parts/call-result.tsx` | 3 | ghi cuộc gọi, màn hẹp: giá, giá chốt, ngày chốt |
| `src/modules/contacts/ui/contacts-grid.tsx` | 5 | thêm và sửa liên hệ: tên, số, email, ghi chú; ô tên trên lưới |

## Có sẵn trên `main`, chờ chủ kho quyết

Lưu xong thì hộp đóng hoặc trang nạp lại, phần gõ thêm mất; lưu hỏng thì chữ còn. Hàng này không đổi cách của các ô ấy. Đọc mã mà thấy,
chưa bấm thử.

| Tệp | Số ô | Nơi người dùng gặp |
| --- | --- | --- |
| `src/app/(app)/settings/members/member-dialogs.tsx` | 2 | Thành viên: mời thành viên, email và tên |
| `src/modules/company-config/ui/layer-dialogs.tsx` | 5 | Tuỳ chỉnh sàn: các hộp thêm, đổi tên |
| `src/modules/company-config/ui/fee-part.tsx` | 2 | Thuế phí: tên khoản, mức |
| `src/modules/contacts/ui/erase-dialog.tsx` | 1 | Liên hệ: ngày ở hộp xoá thông tin |
| `src/modules/listings/ui/listing-cell-edit.tsx` | 2 | Bảng hàng: hộp «Đổi trạng thái», giá chốt và ngày chốt |
| `src/modules/listings/ui/view-name-dialog.tsx` | 1 | Bảng hàng: đặt, đổi tên góc nhìn |

## Đã an toàn từ trước

| Tệp | Số ô | Vì sao |
| --- | --- | --- |
| `src/modules/contacts/ui/owner-part.tsx` | 4 | khoá bằng `readOnly` |
| `src/modules/listings/ui/record-parts/quick-edit.tsx` | 1 | khoá bằng `readOnly` |
| `src/modules/company-config/ui/layer-cell-edit.tsx` | 1 | khoá bằng `readOnly` |
| `src/modules/listings/ui/draft-unit-fields.tsx` | 2 | bản nháp căn: khoá bằng `disabled` |
| `src/modules/listings/ui/record-parts/draft-offer.tsx` | 1 | bản nháp căn: khoá bằng `disabled` |
| `src/modules/listings/ui/record-parts/draft-place-fields.tsx` | 1 | bản nháp căn: khoá bằng `disabled` |
| `src/modules/listings/ui/record-parts/draft-unit-code.tsx` | 1 | bản nháp căn: khoá bằng `disabled` |
| `src/modules/listings/ui/listing-cell-edit.tsx` | 2 | ô giá và ô trường riêng: ô đóng ngay khi gửi |
| `src/modules/listings/ui/add-row.tsx` | 1 | giữ phần gõ thêm |
| `src/modules/messaging/ui/inbox/write-box.tsx` | 1 | giữ phần gõ thêm |

## Không có lúc đang lưu

| Tệp | Số ô | Vì sao |
| --- | --- | --- |
| `src/app/login/login-form.tsx` | 2 | đăng nhập |
| `src/components/candidate/column-filter-cell.tsx` | 1 | lọc |
| `src/modules/contacts/ui/contacts-grid.tsx` | 1 | ô tìm khi gộp liên hệ |
| `src/modules/listings/ui/unit-jump.tsx` | 1 | ô tìm |
| `src/modules/messaging/ui/inbox/conversation-list.tsx` | 1 | ô tìm |
| `src/modules/imports/ui/value-questions.tsx` | 2 | Nạp tệp: câu trả lời giữ trong trang; việc ghi ở bước sau |
| `src/modules/sharing/ui/copy-panel.tsx` | 1 | lời nhắn cho khách: chỉ chép |
| `src/modules/listings/ui/report-unit-error.tsx` | 2 | báo sai thông tin căn: chỉ chia sẻ; xong thì hộp vẫn mở, chữ còn |

## Ô Dự án dùng chung

| Tệp | Số ô | Dùng ở |
| --- | --- | --- |
| `src/modules/company-config/ui/project-field.tsx` | 1 | sáu nơi dưới đây |

| Nơi dùng | Xếp loại |
| --- | --- |
| Sửa căn, `listing-record-edit.tsx` | hàng này sửa: `readOnly`, trước là `disabled` nên mất con trỏ |
| Bản nháp căn, `draft-unit.tsx`, `draft-place-fields.tsx` | đã an toàn: `disabled` |
| Nạp tệp, `file-context.tsx` | không có lúc đang lưu |
| Nối dự án, `link-project.tsx`; gán dự án, `assign-project.tsx` | **có sẵn trên `main`, chờ chủ kho quyết** |

## Mở lại lúc đang lưu: ô bắt đầu từ đâu

Thêm ngày 26/12/2026. Dáng lỗi thứ hai của cùng lúc ấy: bấm lưu, rời ô, mở lại khi máy chủ chưa trả lời. Ô hiện giá trị cũ và so với giá
trị cũ, nên gõ một chữ rồi xoá đúng chữ ấy là ghi giá trị cũ đè lên giá trị vừa lưu; ô nào gửi kèm số bản ghi thì còn bị báo «người khác
vừa sửa» dù chính người ấy vừa sửa.

Cách chung sau khi sửa: ô mở lại hiện giá trị vừa gửi và so với nó. Lưu hỏng mà chưa gõ thì ô về giá trị thật trong sổ, kèm lời báo; đã gõ
thì chữ còn nguyên. Cố ý gõ lại giá trị cũ vẫn lưu được. Lần lưu thứ hai chờ lần đầu trả lời rồi mới gửi, với số bản ghi mới nhất.

| Nơi | Trước khi sửa, mở lại lúc đang lưu | Nguồn | Nay |
| --- | --- | --- | --- |
| Ô tên ở Liên hệ | mốc cũ; tên cũ đè tên mới; tự xung đột | hàng này | đã sửa |
| Ô lớp riêng của sàn | mốc cũ; chữ cũ đè chữ mới | hàng này | đã sửa |
| Tấm giá trên điện thoại | mốc cũ; giá cũ đè giá mới | hàng này | đã sửa |
| Ghi cuộc gọi, màn rộng: ô giá | điền sẵn giá cũ; ở căn chưa đủ thông tin thì gửi lại giá cũ dù không ai gõ ô giá | hàng này | đã sửa |
| Ghi cuộc gọi, màn hẹp | ô giá bắt đầu trống; lần gửi thứ hai tự xung đột | hàng này | đã sửa |
| Sửa căn | mốc cũ; cố ý gõ lại giá trị cũ thì không được ghi; «Hoàn tác» lùi quá một bước | hàng này | đã sửa |
| Sửa liên hệ trong hồ sơ | mốc cũ; tự xung đột, giữ bản của mình thì ghi cả tên cũ | hàng này | đã sửa |
| Sửa chủ nhà, hồ sơ căn còn mở | mốc cũ; tự xung đột | hàng này | đã sửa |
| Sửa chủ nhà, đã đóng hẳn hồ sơ rồi mở lại | mốc cũ; tự xung đột, chữ còn | **có sẵn trên `main`** | chờ chủ kho quyết |
| Đổi tên góc nhìn; các hộp đổi tên, sửa trong Tuỳ chỉnh sàn | hiện chữ cũ; bấm «Lưu» trước khi câu trả lời về thì chữ cũ được gửi | **có sẵn trên `main`** | chờ chủ kho quyết, cùng bốn loại hộp ở hợp đồng |
| Ô giá và ô trường riêng trên Bảng hàng | hàng hiện ngay giá trị vừa gửi; các lần ghi của một căn đi nối nhau | có sẵn | an toàn |
| Hộp «Đổi trạng thái» | cùng một căn thì không mở lại được lúc đang lưu | có sẵn | an toàn |
| Thuế phí | sửa ngay trên trang, không có hộp để mở lại | có sẵn | không có dáng này |
| Thêm liên hệ, ghi chủ nhà, thêm căn, bản nháp căn, mời thành viên, nối và gán dự án, giá sàn, ghi chú cuộc gọi | bắt đầu trống, không có mốc | có sẵn | không có dáng này |

Tám dòng «đã sửa» có ca giữ ở `tests/mot-khoi-mot-kieu/` (E1, E2). Ô tên đã dựng lại trên `main` và trên bản cũ của hàng; ô giá của cuộc gọi
và các nơi còn lại có ca đỏ trên bản cũ của hàng. Hai dòng chờ quyết: đọc mã mà thấy, chưa bấm thử.
