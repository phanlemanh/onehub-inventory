# Review findings — lien-he-tren-luoi (round 9)

## Trong hợp đồng

Không có finding nào map vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Merging two contacts can leave one contact with more than five numbers, which breaks the limit the module itself sets**
  Người dùng thấy gì: Gộp hai liên hệ mỗi bên đã có năm số có thể cho ra một liên hệ mười số. Sau đó người dùng không lưu được chỉnh sửa nào cho liên hệ ấy cho tới khi tự xoá bớt số.
  Căn cứ: Hiếm gặp, không mất dữ liệu, người dùng tự gỡ được bằng cách bớt số trong hồ sơ, nên chấp nhận và ghi lại là hạn chế đã biết.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: known-limits

- **The 30-per-minute phone lookup limit can be bypassed: adding or editing a contact answers the same question with no limit, and also gives the contact's name**
  Người dùng thấy gì: Một người có quyền thêm liên hệ có thể dò từng số điện thoại qua màn thêm hay sửa mà không bị giới hạn, và biết luôn tên người giữ số đó. Như vậy có thể đọc dần danh bạ của sàn mà không bị chặn.
  Căn cứ: Hậu quả có thể lộ danh bạ của sàn mà người dùng không tự gỡ được sau khi đã lộ, nhưng cần quyết định sản phẩm về cách tính lượt nên nên đăng thành một việc riêng.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: new-contract

- **Merging two contacts whose notes together exceed 1000 characters fails with a bare 'invalid' and no explanation**
  Người dùng thấy gì: Hai liên hệ có ghi chú cộng lại quá 1000 ký tự không gộp được và màn chỉ báo lỗi chung chung, không nói lý do.
  Căn cứ: Không mất dữ liệu vì thao tác bị huỷ nguyên vẹn, người dùng tự rút gọn ghi chú rồi gộp lại được, nên chấp nhận tạm.
  file: `src/modules/contacts/contacts-http.ts`
  severity: low
  Đề xuất: known-limits

- **After a failed read, «Thử lại» shows an empty contact list instead of reading again**
  Người dùng thấy gì: Khi tải danh sách liên hệ bị lỗi, bấm Thử lại sẽ hiện danh sách trống như thể sàn không có liên hệ nào, thay vì tải lại.
  Căn cứ: Dễ gây hiểu nhầm là mất liên hệ nhưng không mất dữ liệu thật, tải lại trang là xem lại được, và sửa không đắt nên đáng làm ở một việc riêng.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: medium
  Đề xuất: new-contract

- **Number lookup treats rate-limit, offline and server errors as «no contact has this number», and never asks again**
  Người dùng thấy gì: Khi tra số bị lỗi hoặc bị giới hạn lượt, màn vẫn báo là không có liên hệ nào khớp. Người dùng tưởng số chưa ai có và có thể thêm một liên hệ trùng.
  Căn cứ: Gây kết luận sai mà người dùng khó nhận ra, nhưng không mất dữ liệu và tải lại trang là tra lại được, nên làm sau ở một việc riêng.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: medium
  Đề xuất: new-contract

- **Merge fails with a check-constraint error when the two contacts' notes together exceed 1000 characters**
  Người dùng thấy gì: Hai liên hệ trùng có ghi chú dài cộng lại quá giới hạn sẽ không bao giờ gộp được từ màn hình, và không có lời giải thích.
  Căn cứ: Thao tác bị huỷ nguyên vẹn không mất dữ liệu, người dùng rút gọn ghi chú tay rồi gộp lại được, nên ghi lại là hạn chế đã biết.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: known-limits

- **An 'invalid' refusal with no field problems makes Save do nothing, with no message**
  Người dùng thấy gì: Trong ca hiếm như giao liên hệ cho người đã rời sàn, bấm Lưu không có phản ứng và không báo lý do, người dùng không biết vì sao không lưu được.
  Căn cứ: Rất hiếm, không mất dữ liệu, người dùng chọn lại người khác là xong, nên chấp nhận và ghi lại.
  file: `src/modules/contacts/ui/contacts-grid.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 2: hand-written fixture in the reader's shape. The 409 bodies are typed by hand, never taken from what the server writes**
  Người dùng thấy gì: Một bài kiểm thử dùng câu trả lời viết tay nên có thể không bắt được lỗi nếu máy chủ đổi dạng câu trả lời xung đột. Người dùng chưa thấy tác động nào ngay.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, chỉ làm giảm khả năng bắt lỗi về sau, có thể bổ sung khi chạm tới phần này.
  file: `src/modules/contacts/ui/contacts-door.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: negative assertion alone. «a contact that still owns units is refused instead» only checks that no dialog is present, checks it right after the click, and never pins the refusal sentence**
  Người dùng thấy gì: Bài kiểm thử cho liên hệ còn là chủ nhà của căn chưa kiểm câu báo chặn, nên nếu câu ấy mất đi thì bài vẫn xanh.
  Căn cứ: Người dùng chưa gặp lỗi nào, rủi ro chỉ là lỗi tương lai lọt qua, sửa bài kiểm thử rẻ khi có dịp.
  file: `tests/contacts-screen-ui.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: negative assertion alone. «someone else's record shows why the number is hidden, and no edit» checks neither the reason nor the missing edit**
  Người dùng thấy gì: Bài kiểm thử hồ sơ của người khác không kiểm có nút Sửa hay không, nên nếu nút này hiện nhầm thì bài vẫn xanh.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, các lớp kiểm khác vẫn chặn quyền sửa, có thể làm chặt bài khi chạm tới.
  file: `tests/contacts-screen-ui.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 4: negative assertion alone. The forbidden state only checks that one name is missing, with nothing showing the forbidden state actually drew**
  Người dùng thấy gì: Bài kiểm thử trạng thái không đủ quyền chỉ xem một tên vắng mặt, nên một màn trắng cũng qua được.
  Căn cứ: Không có hậu quả cho người dùng hiện tại, chỉ giảm khả năng bắt lỗi, sửa rẻ khi có dịp.
  file: `tests/contacts-screen-ui.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 5: the title claims the whole class («shows no other») but one point is checked. Only rows[0] is confirmed missing**
  Người dùng thấy gì: Bài kiểm thử lọc theo số đủ chỉ xác nhận một dòng khác biến mất, nên lọc sót dòng khác vẫn có thể lọt.
  Căn cứ: Người dùng chưa gặp lỗi nào, chỉ là bài kiểm thử chưa chặt, nên ghi lại và làm chặt khi có dịp.
  file: `tests/contacts-screen-ui.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 3: footer row count checked as "a string is present", while the promise is the relation between the footer and the number of rows**
  Người dùng thấy gì: Bài kiểm thử chân bảng chỉ xác nhận có một con số, nên nếu số dòng ghi sai thì bài vẫn có thể xanh.
  Căn cứ: Rủi ro thấp, người dùng nhìn thấy và tự nhận ra số sai ngay, chi phí chặt bài lớn hơn hậu quả nên chấp nhận.
  file: `tests/e2e/lien-he.spec.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
