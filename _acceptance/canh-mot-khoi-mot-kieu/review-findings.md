# Review findings: canh-mot-khoi-mot-kieu (round 4)

## Trong hợp đồng

Không có finding nào trong hợp đồng ở round này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật nghiệp vụ mới «đổi dự án của căn chờ phải nói đã thấy dự án nào» không có trong ontology/, trang wiki của thực thể cũng không đổi**
  Người dùng thấy gì: Người dùng không thấy gì khác trên màn. Tài liệu nghiệp vụ còn tả cách cũ, nên người làm sau có thể không biết lần đổi dự án sẽ bị từ chối khi đồng nghiệp đã đổi trước.
  Căn cứ: Không mất hay lộ dữ liệu, chỉ là tài liệu đi sau sản phẩm và bổ sung sau thì rẻ, nhưng đây là quy ước của kho nên cần ghi vết.
  file: `src/modules/listings/unit-project.ts`
  severity: medium
  Đề xuất: known-limits

- **ConflictNote tự dựng lại luật chặn cú bấm thứ hai thay vì dùng useOwnPress, nên cùng một khối chạy hai kiểu**
  Người dùng thấy gì: Ở Thuế phí và Tuỳ chỉnh sàn, hai nút «Giữ bản của tôi» và «Dùng bản mới» phản ứng hơi khác các màn khác. Một cú bấm giữ lâu có thể lọt qua khoảng chặn và bỏ mất chữ đang gõ.
  Căn cứ: Chỉ xảy ra khi có người khác vừa sửa và người dùng bấm theo cách hiếm gặp, mất nhiều nhất là chữ đang gõ và gõ lại được, không lộ dữ liệu.
  file: `src/modules/company-config/ui/conflict-note.tsx`
  severity: medium
  Đề xuất: known-limits

- **Một câu báo lỗi được chép lại ở bốn tệp chữ mới, trùng với câu đã có ở OWNER_COPY**
  Người dùng thấy gì: Hiện các màn báo cùng một câu nên người dùng không thấy khác. Sau này sửa câu ở một chỗ thì các màn có thể nói lệch nhau.
  Căn cứ: Chưa có hậu quả nào cho người dùng, không liên quan dữ liệu, gộp lại sau thì rẻ.
  file: `src/modules/company-config/ui/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Hai tệp giao diện vượt mức 800 dòng vì diff này**
  Người dùng thấy gì: Người dùng không thấy gì. Hai phần giao diện dài hơn mức quy ước nên lần sửa sau khó soát hơn.
  Căn cứ: Không ảnh hưởng hành vi hay dữ liệu, tách ra lúc này thêm rủi ro cho đợt nghiệm thu, để lần sửa sau làm được.
  file: `src/modules/contacts/ui/owner-part.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (nhận quét cả lớp, chỉ có ca điểm): bấm đúp lúc hộp xoá sang người kế chỉ đo ở 80 ms**
  Người dùng thấy gì: Nếu bấm đúp chậm hơn một chút đúng lúc hộp xoá chuyển sang người kế, chưa có bài nào chứng minh người kế không bị xoá nhầm.
  Căn cứ: Xoá nhầm thì không hoàn tác được nên hậu quả nặng, nhưng đây là chỗ chưa đo chứ chưa thấy lỗi thật, và thêm phép đo sau thì rẻ.
  file: `tests/e2e-db/xoa-bam-dup.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim câu đỏ): faults.py nhận mọi AssertionError là đỏ đúng câu khi câu ghim để trống**
  Người dùng thấy gì: Một phần các phép thử phá có thể được ghi là đạt dù bài đỏ vì lý do khác, nên độ tin rằng bài đo bắt được lỗi thấp hơn hồ sơ nói.
  Căn cứ: Không đụng tới sản phẩm hay dữ liệu của người dùng, nhưng làm bằng chứng yếu đi nên người ký cần biết.
  file: `_acceptance/canh-mot-khoi-mot-kieu/rang/faults.py`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (có chuỗi thay cho quan hệ): ca «said by the name of the contact» không kiểm tên liên hệ lẫn lý do**
  Người dùng thấy gì: Nếu sau này câu báo gộp hỏng gọi nhầm tên liên hệ hay nói sai lý do, bài đo vẫn xanh và người dùng có thể đi xử lý nhầm người.
  Căn cứ: Chưa thấy câu báo sai thật, không mất dữ liệu, siết bài đo sau thì rẻ.
  file: `tests/mot-khoi-mot-kieu/contacts.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (toContain thay cho bằng nhau): ô tên trống vẫn qua các ca mới về tên đang lưu và «Hoàn tác»**
  Người dùng thấy gì: Nếu sau này ô tên mở ra trống hoặc chỉ còn một phần tên, bài đo không báo, và người dùng có thể lưu đè tên đúng.
  Căn cứ: Chưa thấy lỗi thật trên sản phẩm, người dùng nhìn thấy ô trống trước khi lưu, và siết bài đo sau thì rẻ.
  file: `tests/mot-khoi-mot-kieu/contacts.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (phủ định đơn độc): «the button beside it … takes a press at once» không có đối chứng dương ở hai hộp**
  Người dùng thấy gì: Nếu nút «Thôi» ở hộp xoá dữ liệu cá nhân hay gỡ thành viên bị khoá trong chốc lát, bài đo không phát hiện và người dùng phải bấm lại.
  Căn cứ: Hậu quả nhẹ vì bấm lại là được, không mất hay lộ dữ liệu.
  file: `tests/mot-khoi-mot-kieu/press.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **LastCalls is a Map mutated in place but read while rendering, so a reopened call sheet keeps comparing with a price whose save failed (r3 · tệp đã đổi)**
  Người dùng thấy gì: Trên màn hẹp, nếu mở lại ngăn ghi cuộc gọi khi giá mới còn đang lưu rồi lần lưu ấy hỏng, ngăn vẫn coi giá đó là giá đang chào. Gõ lại đúng giá ấy thì máy báo không có gì để lưu.
  Căn cứ: Hậu quả đáng kể vì giá tưởng đã đổi mà thật ra chưa được giữ, dù chỉ xảy ra khi mạng hỏng đúng lúc; đóng ngăn mở lại có thể gỡ, nên đáng làm thành một việc riêng để người ký cân nhắc.
  file: `src/modules/listings/ui/record-parts/call-result.tsx`
  severity: medium
  Đề xuất: new-contract

- **The draft's toldLater works out the kind of failure by comparing finished Vietnamese sentences, and misses the "gone" kind (r3)**
  Người dùng thấy gì: Đã rời và bỏ bản nháp căn, nếu lần lưu về muộn báo mục đã chọn không còn, lời báo vẫn bảo tìm rồi chọn lại trong bản nháp không còn nữa.
  Căn cứ: Chỉ là câu báo gây lúng túng trong một tình huống hiếm, không làm mất hay lộ thêm dữ liệu, và người dùng tạo lại bản nháp được.
  file: `src/modules/listings/ui/record-parts/draft-submit.ts`
  severity: low
  Đề xuất: known-limits

- **behaviors.md says closing an untouched cell without writing applies to the inventory only, but this diff gives Contacts and the company layer the same rule (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy khác gì; tài liệu hành vi nói quy tắc đóng ô chưa gõ chỉ có ở Bảng hàng trong khi Liên hệ và lớp riêng của sàn cũng vậy, nên màn làm sau có thể dựng theo mô tả sai.
  Căn cứ: Không ảnh hưởng dữ liệu hay người dùng hôm nay, và sửa câu chữ tài liệu sau này rất rẻ.
  file: `design/behaviors.md`
  severity: low
  Đề xuất: known-limits

- **The new test helper reader.ts has 1,661 lines and page.test.tsx has 1,359, over the 800-line file limit (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì; chỉ là vài tệp bài kiểm quá dài, người bảo trì sau đọc và sửa khó hơn.
  Căn cứ: Không chạm tới sản phẩm hay dữ liệu, còn tách tệp lúc này tốn công và phải kiểm lại nhiều mà không đem lại gì cho người dùng.
  file: `tests/mot-khoi-mot-kieu/reader.ts`
  severity: low
  Đề xuất: wont-fix

- **Phần sửa căn mở lại lúc đang lưu bỏ sót Dự án: ô hiện dự án cũ, chọn lại dự án cũ không được ghi, «Hoàn tác» lùi quá một bước (r3 · tệp đã đổi)**
  Người dùng thấy gì: Mở lại phần sửa căn khi lần lưu trước chưa xong thì ô Dự án còn hiện dự án cũ. Chọn lại dự án cũ rồi Lưu sẽ không được ghi mà không báo gì, và «Hoàn tác» có thể trả về sai dự án.
  Căn cứ: Có thể ghi sai dự án của căn mà người dùng không hay biết, nên không nên coi là giới hạn đã nhận; phạm vi hẹp ở căn chờ danh mục và lúc mạng chậm, đáng một việc riêng.
  file: `src/modules/listings/ui/listing-record-edit.tsx`
  severity: medium
  Đề xuất: new-contract

- **heldBefore giữ một giá trị cho mỗi căn: lần ghi kế trong hàng đợi đè lên trước khi được đọc, nên «Hoàn tác» ghi lại chính giá trị vừa lưu (r3 · tệp đã đổi)**
  Người dùng thấy gì: Khi lưu cùng một căn ba lần liên tiếp lúc mạng chậm, bấm «Hoàn tác» ở lần giữa có thể báo đã hoàn tác mà dữ liệu không đổi.
  Căn cứ: Máy báo đã hoàn tác trong khi giá trị vẫn như cũ là sai về dữ liệu, dù cần ba lần lưu chồng nhau nên hiếm; người dùng sửa tay lại được.
  file: `src/modules/listings/ui/use-listing-cell-edit.tsx`
  severity: low
  Đề xuất: new-contract

- **Hình dạng 4 (âm tính một mình, không ghim thông điệp): ca «says the call was not saved» xanh với bất kỳ câu báo nào, kể cả câu «đã lưu» (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì hôm nay; nhưng nếu sau này lời báo cuộc gọi hay sửa căn bị đổi sai, kể cả thành «đã lưu», bộ kiểm vẫn không phát hiện.
  Căn cứ: Là lỗ hổng của bài kiểm chứ chưa phải lỗi trên sản phẩm, không làm mất hay lộ dữ liệu, và siết thêm sau này rẻ.
  file: `tests/mot-khoi-mot-kieu/page.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» thay cho quan hệ bằng nhau): ô tên bị xoá trắng vẫn qua ca «trở về giá trị đang được giữ» (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì hôm nay; nhưng nếu sau này sửa liên hệ hỏng mà ô tên bị trắng hoặc cụt, bộ kiểm vẫn không báo.
  Căn cứ: Chỉ là bài kiểm lỏng, chưa thấy lỗi thật trên sản phẩm, và sửa sau rất rẻ.
  file: `tests/mot-khoi-mot-kieu/contacts.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (đo tổng số thay cho quan hệ «không mất câu nào»): E12 vẫn xanh khi một câu khẳng định cũ bị bỏ, vì chính hàng này đã thêm câu mới vào cùng tệp (r3)**
  Người dùng thấy gì: Người dùng không gặp gì trực tiếp; phép đo giữ bài kiểm cũ chỉ đếm tổng, nên một vài kiểm tra cũ có thể bị bỏ mà vẫn được báo đạt.
  Căn cứ: Không đụng sản phẩm hay dữ liệu, nhưng lời hứa «không mất kiểm tra nào» yếu hơn chữ viết, người ký nên biết điều đó trước khi nhận.
  file: `_acceptance/canh-mot-khoi-mot-kieu/rang/old-tests.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt»): `proof` của dòng miễn chỉ cần chữ nằm đâu đó trong tệp, không cần là một ca đang chạy (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì; nhưng một ô được miễn hỏi vẫn được chấp nhận dù bài kiểm làm chứng cho lý do miễn đã bị tắt hoặc không còn là một bài kiểm.
  Căn cứ: Chỉ làm yếu việc canh về sau, không mất hay lộ dữ liệu hôm nay, và siết lại sau này không tốn nhiều.
  file: `tests/mot-khoi-mot-kieu/typed.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): bốn thư viện ngày được khai, chỉ `date-fns` có ca đỏ (r3)**
  Người dùng thấy gì: Người dùng không gặp gì; chỉ một trong bốn thư viện ngày được thử, nên nếu ai gỡ ba tên còn lại khỏi danh sách canh thì không có gì báo.
  Căn cứ: Cần có người cố ý hay vô tình sửa danh sách canh thì mới có tác dụng, hậu quả rất nhẹ so với công theo dõi thêm một việc.
  file: `tests/mot-khoi-mot-kieu/dates.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (âm tính một mình): hàng `leaveOpenRecord` của ca «goes at once» chỉ đòi không có hộp hỏi, không đòi việc đã chạy (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì; một trường hợp kiểm chỉ xác nhận không hiện hộp hỏi mà không xác nhận việc vừa bấm đã chạy.
  Căn cứ: Các trường hợp bên cạnh có thể vẫn bắt được lỗi chung, hậu quả rất nhẹ và không chạm dữ liệu.
  file: `tests/mot-khoi-mot-kieu/frame.test.tsx`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
