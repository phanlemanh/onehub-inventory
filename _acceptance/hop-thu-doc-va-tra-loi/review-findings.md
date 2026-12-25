# Review findings: hop-thu-doc-va-tra-loi (round 2)

## Trong hợp đồng

- **«Xong» đóng được cuộc còn tin của chủ nhà mà người bấm chưa thấy, vì seenSeq lấy theo dòng cuối trên màn, kể cả tin hay ghi chú của chính mình** — `src/modules/messaging/ui/inbox/use-inbox.ts:271` · medium · AC: AC-6
  `mark()` gửi `seenSeq: lastSeq(talk)`, là seq của dòng cuối thuộc bất kỳ loại nào. Máy chủ (`markConversation`, src/modules/messaging/conversation-store.ts:266-268) chỉ chặn khi `last_in_seq > seenSeq`. Sau khi gửi tin hay lưu ghi chú, `write()` tự ghép dòng vừa ghi vào danh sách qua `keep(...)` mà chưa tải lại các dòng ở giữa.  Chuỗi lỗi: 1. Màn đang có tới seq 9. 2. Chủ nhà nhắn, tin vào cơ sở dữ liệu với seq 10. Màn chưa thấy vì mỗi 3 giây mới hỏi một lần. 3. Đầu chủ bấm «Gửi» hoặc «Lưu ghi chú», dòng của họ có seq 11. Màn thành [.., 9, 11], thiếu 10, và mọi lời hỏi đang bay bị `tooLate()` bỏ. 4. Đầu chủ bấm «Xong» trước khi `refresh()` trả lời, hoặc khi lần tải lại ấy lỗi. Trình duyệt gửi seenSeq = 11. 5. Máy chủ so 10 <= 11 nên nhận. Cuộc sang «Đã xong», không còn «Chờ trả lời», dù tin seq 10 chưa từng hiện lúc bấm.  Việc này trái với chú thích của `markConversation` («Done only covers what the person has seen») và với AC-6 («A nhắn đúng lúc D bấm Xong thì cuộc không bị nằm ở Đã xong»). Trả lời rồi bấm «Xong» ngay là thao tác thường gặp, nhưng cửa sổ lỗi ngắn: chỉ kéo dài tới khi lần tải lại xong.  Bài kiểm hiện có không bắt được. Bài ở use-inbox.test.tsx:513 chỉ dùng các dòng đã tải từ máy chủ. Bài chạy đua ở tests/db/hop-thu-viec.db.test.ts:810 truyền thẳng `last_in_seq` làm seenSeq.  Hướng sửa: gửi seq lớn nhất của các dòng `kind === "in"` đang hiện (0 nếu không có), thay cho seq của dòng cuối bất kỳ. Thêm ca kiểm: có tin tới chưa hiện, gửi một tin, rồi bấm «Xong» trước khi tải lại thì phải nhận 409.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Module listings đọc thẳng bảng listing_owners của module contacts**
  Người dùng thấy gì: Người dùng hiện chưa thấy gì khác. Nếu sau này luật xác định ai còn là chủ nhà đổi, danh sách căn cạnh cuộc trò chuyện có thể lệch với phần còn lại của sản phẩm.
  Căn cứ: Chưa gây sai màn hình hay lộ dữ liệu; là nợ tổ chức bên trong, sửa sau không tốn nhiều.
  file: `src/modules/listings/kept-units.ts`
  severity: medium
  Đề xuất: known-limits

- **Cửa dịch vụ nhận mã người dùng Zalo tới 200 ký tự, cơ sở dữ liệu chỉ nhận 100: một kết quả vượt mức làm hỏng cả báo cáo và bị gửi lại**
  Người dùng thấy gì: Nếu Zalo trả một mã người dùng dài bất thường, kết quả các việc và trạng thái kết nối đi cùng đợt báo ấy bị kẹt, lặp lại mà không tự thoát.
  Căn cứ: Khả năng xảy ra rất thấp vì mã Zalo thật ngắn hơn nhiều, nhưng nếu xảy ra thì người dùng không tự gỡ được; sửa sau rẻ.
  file: `src/modules/messaging/service-request.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích trong sổ kiến trúc nói Hộp thư hiện số đã che, mã thì cố ý không đưa số nào ra**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Người làm sau đọc sổ kiến trúc có thể tưởng việc hiện số đã che trong Hộp thư đã được duyệt.
  Căn cứ: Chỉ là một câu ghi chú lệch, không lộ dữ liệu, sửa rất rẻ.
  file: `architecture/modules.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): «group message stored» của E1 đo bộ lọc nhóm nằm trong đồ giả, không phải bộ lọc của sản phẩm**
  Người dùng thấy gì: Người dùng hiện không gặp gì vì tin nhóm vẫn được lọc. Nếu bộ lọc thật bị gỡ, bài kiểm trọn luồng sẽ không báo.
  Căn cứ: Vẫn còn một bài kiểm nhỏ giữ bộ lọc thật; đây là độ chắc của bài kiểm, không phải lỗi người dùng thấy.
  file: `_acceptance/hop-thu-doc-va-tra-loi/rang/pha.pw.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «Zalo từ chối» khi gửi của E5 dựng một kết quả mà adapter thật không bao giờ sinh ra**
  Người dùng thấy gì: Khi Zalo thật trả mã lỗi cho một lần gửi, người dùng sẽ thấy «Chưa rõ tin đã đi chưa» chứ không thấy «Zalo từ chối tin này» như bài kiểm mô tả.
  Căn cứ: Không mất tin và không tự gửi lại; câu hiện ra kém cụ thể hơn, người dùng vẫn tự xem và gửi lại được.
  file: `tests/e2e-db/hop-thu-canh.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là quan hệ lý do → câu): đổi chéo hai lý do «chưa đi» vẫn xanh**
  Người dùng thấy gì: Người dùng hiện không thấy sai. Nếu sau này hai câu giải thích «Chưa đi» bị tráo, không bài kiểm nào báo và người dùng sẽ đọc sai lý do.
  Căn cứ: Chưa có lỗi thật, chỉ ảnh hưởng hai lý do ít gặp, bổ sung bài kiểm sau rẻ.
  file: `src/modules/messaging/ui/inbox/copy.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): «Chờ trả lời» khi tin cuối «Chưa đi» hay «Chưa rõ» chỉ đo trên cặp số tự đặt**
  Người dùng thấy gì: Người dùng hiện không thấy sai. Nếu về sau tin không đi được lại làm cuộc rời khỏi «Chờ trả lời», chủ nhà có thể bị bỏ quên mà bài kiểm không báo.
  Căn cứ: Chưa có lỗi thật; là bảo vệ chống hỏng về sau, bổ sung rẻ.
  file: `src/modules/messaging/conversation.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): Enter ở «từng trạng thái khoá gửi» chỉ đo một trạng thái**
  Người dùng thấy gì: Người dùng hiện không thấy sai. Việc phím Enter không gửi gì mới được kiểm khi mất kết nối, chưa kiểm ở bốn tình huống khoá gửi khác.
  Căn cứ: Chưa thấy lỗi thật; rủi ro còn lại là về độ phủ kiểm tra, bổ sung sau rẻ.
  file: `tests/e2e-db/hop-thu-canh.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (chiều đỏ dùng dữ liệu tự đặt): «một tệp trong paths đổi sau lần thử» của E11 không chạy hàm đo thật**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng trực tiếp. Lần thử với Zalo thật có thể vẫn được coi là còn giá trị dù một phần mã đã đổi sau đó.
  Căn cứ: Chỉ ảnh hưởng độ tin của hồ sơ nghiệm thu, người ký có thể đối chiếu bằng mắt; không đụng dữ liệu người dùng.
  file: `_acceptance/hop-thu-doc-va-tra-loi/rang/doc-thu-that.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): «tên trên Zalo 0 lần thấy» không có đối chứng là cái tên từng tới dịch vụ**
  Người dùng thấy gì: Chưa thấy tên trên Zalo bị lưu lại. Nhưng nếu sản phẩm lỡ giữ tên ấy, bài kiểm trọn luồng sẽ không phát hiện.
  Căn cứ: Liên quan dữ liệu cá nhân nhưng chưa có rò rỉ nào được chỉ ra; người ký nên biết phép kiểm này chưa chứng minh được.
  file: `tests/e2e-db/hop-thu-canh.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): phép quét sau khi xoá dữ liệu cá nhân chạy trên ba bảng Hộp thư đang rỗng**
  Người dùng thấy gì: Người dùng hiện không bị ảnh hưởng. Một trong các bài kiểm việc xoá dữ liệu cá nhân không thực sự chứng minh gì cho Hộp thư.
  Căn cứ: Việc xoá vẫn được kiểm ở hai chỗ khác; bổ sung dữ liệu mẫu sau rẻ.
  file: `tests/db/xoa-du-lieu-khong-sot.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (bản chép tay thay cho bên ghi thật): bài «Xong» tự viết câu lệnh cập nhật có điều kiện rồi đo chính nó**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Có một bài kiểm về «Xong» không đo sản phẩm, nhưng luật ấy được kiểm ở chỗ khác.
  Căn cứ: Không có hậu quả cho người dùng và đã có bài kiểm khác giữ luật.
  file: `tests/db/hop-thu.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
