# Review findings: hop-thu-doc-va-tra-loi — round 4

## Trong hợp đồng

Vòng này không có phát hiện nào trong hợp đồng.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Gửi tin hay lưu ghi chú hỏng sau khi người dùng đã sang cuộc khác: lỗi bị nuốt, không câu nào nói tin chưa đi**
  Người dùng thấy gì: Bấm «Gửi» hoặc «Lưu ghi chú» rồi sang ngay cuộc khác, nếu lần ấy hỏng thì không có lời báo nào; quay lại chỉ thấy chữ còn trong ô như bản nháp, dễ tưởng chủ nhà đã nhận. Đổi ngăn trong lúc chờ thì lời báo lỗi của tin có thể hiện dưới ô ghi chú rồi mất.
  Căn cứ: Chỉ xảy ra khi lần gửi hỏng đúng lúc người dùng vừa rời đi; chữ không mất, không gửi trùng và người dùng tự gửi lại được, nhưng họ có thể không biết là cần gửi lại, nên người ký cân nhắc trước khi nhận làm hạn chế.
  file: `src/modules/messaging/ui/inbox/write-box.tsx`
  severity: medium
  Đề xuất: known-limits

- **Cuộc báo «thuộc số Zalo trước của sàn» nhưng vẫn nói Zalo đang mất kết nối: màn ghép trạng thái kết nối cũ của danh sách với lý do khoá mới của cuộc (r4)**
  Người dùng thấy gì: Ngay sau khi sàn nối lại Zalo bằng số khác, ở cuộc cũ màn có thể trong khoảng 15 giây vừa nói cuộc thuộc số trước, vừa nói Zalo đang mất kết nối, và chưa hiện nút «Tìm trên Zalo». Sau đó màn tự đúng lại.
  Căn cứ: Hậu quả nhẹ và ngắn: không mất hay lộ dữ liệu, không gửi nhầm, người dùng chỉ cần chờ một lát; nhưng nên ghi lại vì câu báo sai có thể làm họ tưởng việc nối lại chưa thành, và ảnh bằng chứng của vòng này chưa cho thấy trạng thái đã ổn định.
  file: `src/modules/messaging/ui/inbox/conversation-pane.tsx`
  severity: low
  Đề xuất: known-limits

- **Luật mới «tin đi và ghi chú mang đúng tên người viết» có trong mã nhưng không được khai ở ontology (r3)**
  Người dùng thấy gì: Người dùng không gặp gì khác: tin và ghi chú vẫn mang đúng tên người viết. Chỉ tài liệu mô tả nghiệp vụ còn thiếu luật này, nên người làm sau có thể không biết nó đang được giữ.
  Căn cứ: Hậu quả nhẹ, không mất hay lộ dữ liệu; luật đã ghi ở trang quyết định và nhật ký, bổ sung mô tả sau thì rẻ.
  file: `db/migrations/072_hop_thu_zalo.sql`
  severity: low
  Đề xuất: known-limits

- **Tên dự phòng «—» của người viết nay luôn bị cơ sở dữ liệu từ chối (r3)**
  Người dùng thấy gì: Trong trường hợp hiếm sản phẩm không lấy được tên người đang viết, lưu ghi chú hoặc giao việc sẽ báo lỗi máy chủ chung chung thay vì nói rõ lý do.
  Căn cứ: Hầu như không xảy ra vì người viết phải đang đăng nhập vào sàn; không có gì bị ghi sai hay bị lộ.
  file: `src/modules/messaging/conversation-store.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 2 (khuôn viết tay thay cho vòng rút-từ-cửa-thật): «its answers are ones the real doors give» so dữ liệu giả với một bảng luật chép tay, không với cửa thật (r3)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Phép kiểm dữ liệu mẫu của màn Hộp thư không tự phát hiện được khi dữ liệu mẫu lệch với câu trả lời thật, nên một lỗi hiển thị sau này có thể lọt.
  Căn cứ: Không ảnh hưởng dữ liệu hay quyền truy cập; làm phép đo lấy từ cửa thật là việc riêng, không cần chặn hàng này.
  file: `tests/hop-thu-trang.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (chiều đỏ không ghim thông điệp): ba ca phá ghim bằng TÊN bài kiểm, mà tên ấy được in cả khi bài ấy xanh (r3)**
  Người dùng thấy gì: Người dùng không gặp gì. Ở một số nơi chạy, ba ca tự phá thử có thể báo đạt dù bài kiểm cần đỏ vẫn xanh, nên bằng chứng cho ba điểm ấy yếu hơn vẻ ngoài.
  Căn cứ: Không đụng tới sản phẩm hay dữ liệu; theo chính finding, khi chạy bằng tác tử phép ghim vẫn đúng.
  file: `_acceptance/hop-thu-doc-va-tra-loi/rang/pha.mjs`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp ghim không phải thông điệp đã tuyên): chiều đỏ «bỏ mã sàn khỏi chủ của thẻ» của E12 (r3)**
  Người dùng thấy gì: Người dùng không gặp gì. Một kiểm tra sau khi tải lại trang khi đổi sàn chưa được chứng minh là sẽ báo đỏ khi có lỗi.
  Căn cứ: Ca phá thật vẫn đỏ ở kiểm tra đứng trước về việc sàn cũ còn trên màn, nên rủi ro thấp và chỉnh sau thì rẻ.
  file: `_acceptance/hop-thu-doc-va-tra-loi/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): «every call says for whom the tab was drawn» chỉ gọi một phần các cửa (r3)**
  Người dùng thấy gì: Hiện người dùng không gặp gì. Nếu sau này một thao tác trên Hộp thư quên gửi kèm thẻ đang mở cho ai, bài kiểm phía màn sẽ không phát hiện.
  Căn cứ: Chưa có lỗi nào đang xảy ra và các thao tác hiện đi chung một lối gửi; bổ sung bài kiểm sau thì rẻ.
  file: `src/modules/messaging/ui/inbox/use-inbox.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Module listings đọc thẳng bảng listing_owners của module contacts (r2)**
  Người dùng thấy gì: Người dùng hiện chưa thấy gì khác. Nếu sau này luật xác định ai còn là chủ nhà đổi, danh sách căn cạnh cuộc trò chuyện có thể lệch với phần còn lại của sản phẩm.
  Căn cứ: Chưa gây sai màn hình hay lộ dữ liệu; là nợ tổ chức bên trong, sửa sau không tốn nhiều.
  file: `src/modules/listings/kept-units.ts`
  severity: medium
  Đề xuất: known-limits

- **Cửa dịch vụ nhận mã người dùng Zalo tới 200 ký tự, cơ sở dữ liệu chỉ nhận 100: một kết quả vượt mức làm hỏng cả báo cáo và bị gửi lại (r2)**
  Người dùng thấy gì: Nếu Zalo trả một mã người dùng dài bất thường, kết quả các việc và trạng thái kết nối đi cùng đợt báo ấy bị kẹt, lặp lại mà không tự thoát.
  Căn cứ: Khả năng xảy ra rất thấp vì mã Zalo thật ngắn hơn nhiều, nhưng nếu xảy ra thì người dùng không tự gỡ được; sửa sau rẻ.
  file: `src/modules/messaging/service-request.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích trong sổ kiến trúc nói Hộp thư hiện số đã che, mã thì cố ý không đưa số nào ra (r2)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Người làm sau đọc sổ kiến trúc có thể tưởng việc hiện số đã che trong Hộp thư đã được duyệt.
  Căn cứ: Chỉ là một câu ghi chú lệch, không lộ dữ liệu, sửa rất rẻ.
  file: `architecture/modules.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): «group message stored» của E1 đo bộ lọc nhóm nằm trong đồ giả, không phải bộ lọc của sản phẩm (r2)**
  Người dùng thấy gì: Người dùng hiện không gặp gì vì tin nhóm vẫn được lọc. Nếu bộ lọc thật bị gỡ, bài kiểm trọn luồng sẽ không báo.
  Căn cứ: Vẫn còn một bài kiểm nhỏ giữ bộ lọc thật; đây là độ chắc của bài kiểm, không phải lỗi người dùng thấy.
  file: `_acceptance/hop-thu-doc-va-tra-loi/rang/pha.pw.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «Zalo từ chối» khi gửi của E5 dựng một kết quả mà adapter thật không bao giờ sinh ra (r2)**
  Người dùng thấy gì: Khi Zalo thật trả mã lỗi cho một lần gửi, người dùng sẽ thấy «Chưa rõ tin đã đi chưa» chứ không thấy «Zalo từ chối tin này» như bài kiểm mô tả.
  Căn cứ: Không mất tin và không tự gửi lại; câu hiện ra kém cụ thể hơn, người dùng vẫn tự xem và gửi lại được.
  file: `tests/e2e-db/hop-thu-canh.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là quan hệ lý do → câu): đổi chéo hai lý do «chưa đi» vẫn xanh (r2)**
  Người dùng thấy gì: Người dùng hiện không thấy sai. Nếu sau này hai câu giải thích «Chưa đi» bị tráo, không bài kiểm nào báo và người dùng sẽ đọc sai lý do.
  Căn cứ: Chưa có lỗi thật, chỉ ảnh hưởng hai lý do ít gặp, bổ sung bài kiểm sau rẻ.
  file: `src/modules/messaging/ui/inbox/copy.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): «Chờ trả lời» khi tin cuối «Chưa đi» hay «Chưa rõ» chỉ đo trên cặp số tự đặt (r2)**
  Người dùng thấy gì: Người dùng hiện không thấy sai. Nếu về sau tin không đi được lại làm cuộc rời khỏi «Chờ trả lời», chủ nhà có thể bị bỏ quên mà bài kiểm không báo.
  Căn cứ: Chưa có lỗi thật; là bảo vệ chống hỏng về sau, bổ sung rẻ.
  file: `src/modules/messaging/conversation.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): Enter ở «từng trạng thái khoá gửi» chỉ đo một trạng thái (r2)**
  Người dùng thấy gì: Người dùng hiện không thấy sai. Việc phím Enter không gửi gì mới được kiểm khi mất kết nối, chưa kiểm ở bốn tình huống khoá gửi khác.
  Căn cứ: Chưa thấy lỗi thật; rủi ro còn lại là về độ phủ kiểm tra, bổ sung sau rẻ.
  file: `tests/e2e-db/hop-thu-canh.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (chiều đỏ dùng dữ liệu tự đặt): «một tệp trong paths đổi sau lần thử» của E11 không chạy hàm đo thật (r2)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng trực tiếp. Lần thử với Zalo thật có thể vẫn được coi là còn giá trị dù một phần mã đã đổi sau đó.
  Căn cứ: Chỉ ảnh hưởng độ tin của hồ sơ nghiệm thu, người ký có thể đối chiếu bằng mắt; không đụng dữ liệu người dùng.
  file: `_acceptance/hop-thu-doc-va-tra-loi/rang/doc-thu-that.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): «tên trên Zalo 0 lần thấy» không có đối chứng là cái tên từng tới dịch vụ (r2)**
  Người dùng thấy gì: Chưa thấy tên trên Zalo bị lưu lại. Nhưng nếu sản phẩm lỡ giữ tên ấy, bài kiểm trọn luồng sẽ không phát hiện.
  Căn cứ: Liên quan dữ liệu cá nhân nhưng chưa có rò rỉ nào được chỉ ra; người ký nên biết phép kiểm này chưa chứng minh được.
  file: `tests/e2e-db/hop-thu-canh.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): phép quét sau khi xoá dữ liệu cá nhân chạy trên ba bảng Hộp thư đang rỗng (r2)**
  Người dùng thấy gì: Người dùng hiện không bị ảnh hưởng. Một trong các bài kiểm việc xoá dữ liệu cá nhân không thực sự chứng minh gì cho Hộp thư.
  Căn cứ: Việc xoá vẫn được kiểm ở hai chỗ khác; bổ sung dữ liệu mẫu sau rẻ.
  file: `tests/db/xoa-du-lieu-khong-sot.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (bản chép tay thay cho bên ghi thật): bài «Xong» tự viết câu lệnh cập nhật có điều kiện rồi đo chính nó (r2)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Có một bài kiểm về «Xong» không đo sản phẩm, nhưng luật ấy được kiểm ở chỗ khác.
  Căn cứ: Không có hậu quả cho người dùng và đã có bài kiểm khác giữ luật.
  file: `tests/db/hop-thu.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
