# Review findings: so-co-zalo-va-ket-ban (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Ontology khai quyền xem MessagingRelation là viewConversations, trong khi luật dòng và cửa API dùng findOwnerOnZalo**
  Người dùng thấy gì: Hôm nay người dùng không thấy khác gì. Tài liệu mô tả ai được xem quan hệ kết bạn đang ghi khác luật thật, nên khi sau này nới quyền đọc Hộp thư, người làm tiếp có thể hiểu nhầm ai được thấy.
  Căn cứ: Chưa lộ dữ liệu vì hiện hai quyền cùng phạm vi người, sửa sau rẻ nhưng cần nhớ trước khi làm hàng nới quyền đọc Hộp thư.
  file: `ontology/entities/MessagingRelation.yaml`
  severity: low
  Đề xuất: known-limits

- **LIMITS.invitationsPerDay là bản chép không ai dùng của luật 20 lời mời mỗi ngày**
  Người dùng thấy gì: Người dùng không gặp gì: sàn vẫn bị chặn đúng ở lời mời thứ 21. Chỉ có rủi ro là lần sau đổi trần, một con số ghi ở chỗ khác bị bỏ quên.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, và dọn sau rất rẻ.
  file: `src/modules/messaging/service-protocol.ts`
  severity: low
  Đề xuất: known-limits

- **Nút gửi lời mời kết bạn lấy chữ từ nhãn của khái niệm khác (mời thành viên vào sàn)**
  Người dùng thấy gì: Nút hiện đúng chữ. Nếu sau này ai đổi chữ của việc mời thành viên vào sàn, nút gửi lời mời kết bạn cho chủ nhà sẽ đổi theo và sai nghĩa.
  Căn cứ: Hôm nay không sai gì trên màn, không đụng dữ liệu, sửa sau rẻ.
  file: `src/modules/messaging/ui/person/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): `noWholeNumber` tìm số viết liền trong khi màn viết số có dấu cách, nên không thể đỏ**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Nhưng nếu sau này việc tìm trên Zalo vô tình làm hiện đủ số chủ nhà, bài kiểm tự động sẽ không báo.
  Căn cứ: Số chủ nhà là dữ liệu cá nhân nên đáng ghi lại, nhưng hiện chưa có dấu hiệu lộ và bổ sung phép kiểm sau này rẻ.
  file: `tests/e2e-db/ket-ban-tim.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không ghim lý do): cửa mời «từ chối» khi hết phiên hay đã ngắt được đo trên người vốn đã bị từ chối vì lý do khác**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Nếu sau này việc chặn lời mời khi Zalo chưa nối, đã ngắt hay hết phiên bị hỏng, bài kiểm tự động có thể vẫn báo đạt.
  Căn cứ: Đây là thiếu sót của phép kiểm chứ chưa phải lỗi của sản phẩm, không mất hay lộ dữ liệu, bổ sung sau rẻ.
  file: `tests/e2e-db/ket-ban-chua-noi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): «mọi trạng thái zalo-* của sổ màn» không được đối chiếu với sổ, và hai trạng thái của Hộp thư lọt khỏi ma trận**
  Người dùng thấy gì: Hai tình huống trong Hộp thư (số không có Zalo, người đang gắn với liên hệ khác) chưa được kiểm về dễ đọc, tràn ngang, cỡ nút và chế độ tối. Người dùng điện thoại có thể gặp lỗi trình bày ở đó mà chưa ai biết.
  Căn cứ: Hậu quả nếu có chỉ là trình bày, không mất hay lộ dữ liệu, và bổ sung phép kiểm sau này rẻ.
  file: `tests/e2e/ket-ban.spec.ts`
  severity: medium
  Đề xuất: known-limits

## Chi tiết kỹ thuật (tra cứu cho các mục trên)

1. `ontology/entities/MessagingRelation.yaml:122` — severity low, source: conventions.
   `vong_doi.xem.co: viewConversations` nói rằng ai đọc được cuộc trò chuyện thì xem được quan hệ kết bạn. Mã làm khác, và làm khác có chủ ý. Policy `messaging_relations_read_by_permission` (073_quan_he_zalo.sql dòng 57-60, viết lại ở 073_tinh_chu_nha_mot_lan.sql) hỏi `app.allowed('findOwnerOnZalo')`. `ontology/actions.yaml` đặt `table messaging_relations select` và `GET /api/v1/messaging/relations/[contact]` dưới `findOwnerOnZalo`. Chú thích của migration (dòng 55-56) nói rõ vế này không dựa vào «đọc được cuộc», vì hàng ZL-3 sẽ cho người được giao đọc cuộc mà người ấy không được thấy quan hệ. Hôm nay hai quyền cùng phạm vi (`ListAgent: own`) nên chưa ai thấy sai. Khi ZL-3 nới `viewConversations`, ontology (nguồn sự thật theo AGENTS.md) sẽ nói ngược với luật đang chạy. Nguyên nhân có thể là `tools/coverage_matrix/lifecycle.py` chỉ nhận thao tác `kind: query` ở ô `xem`, còn `findOwnerOnZalo` là `command`. Hướng xử lý: thêm một thao tác query riêng cho việc đọc quan hệ, hoặc ghi rõ chỗ lệch này ngay trong tệp.

2. `src/modules/messaging/service-protocol.ts:44` — severity low, source: conventions.
   AGENTS.md: «Every business rule should live in exactly one place». Trần 20 lời mời mỗi ngày được thi hành ở `app.messaging_day_limit` (db/migrations/073_quan_he_zalo.sql dòng 68-70, số 20 viết thẳng). Hằng `invitationsPerDay: 20` thêm ở đây không được mã, dịch vụ hay bài đo nào đọc: tìm cả kho chỉ thấy dòng định nghĩa và bản kế hoạch. Hằng cạnh nó, `lookupsPerDay`, còn được tests/db/hop-thu-api.db.test.ts so với cơ sở dữ liệu. Các bài đo của lời mời (tests/db/ket-ban.db.test.ts, ket-ban-api.db.test.ts) lại viết thẳng số 20. Đổi trần ở SQL thì hằng này sai mà không bài nào đỏ. Hướng xử lý: bỏ hằng, hoặc cho bài đo trần lời mời đọc `LIMITS.invitationsPerDay` như bài của lần tìm.

3. `src/modules/messaging/ui/person/copy.ts:27` — severity low, source: conventions.
   AGENTS.md: «User-facing words come from ontology/labels.yaml, by concept». `send: LABELS.SendInvite.pref` dùng khái niệm `SendInvite`. Trong ontology/labels.yaml, khái niệm này nằm ở nhóm thành viên (cạnh `Member`, `Invite`, `ChangeRoles`), và ngoài khối Zalo thì chỉ màn Cài đặt › Thành viên dùng. Lời mời kết bạn trên Zalo là khái niệm riêng, và chính thay đổi này đã thêm `SendFriendInvitation` cho nó, nhưng nhãn ấy chỉ có chữ «Kết bạn». Hai khái niệm chỉ tình cờ trùng chữ «Gửi lời mời». Ai đổi nhãn mời thành viên (ví dụ thành «Gửi lời mời vào sàn») thì nút gửi lời mời tới chủ nhà đổi theo và thành sai nghĩa. Các bài đo cũng lấy chữ từ `LABELS.SendInvite.pref` (person.test.tsx, invite.test.tsx, tab-owner.test.tsx) nên không bắt được. Hướng xử lý: thêm một nhãn riêng cho nút gửi lời mời kết bạn trong labels.yaml.

4. `tests/e2e-db/ket-ban-tim.spec.ts:51` — severity medium, source: measurement.
   `noWholeNumber` là `expect(page.locator("body")).not.toContainText(/09000000\d\d/)`, gọi ở dòng 196, 202, 213 để giữ lời hứa của E1 «màn không có số đủ». Sản phẩm luôn vẽ số đủ qua `showPhone` (src/modules/contacts/phone.ts:23), ra «0900 000 021». Hai chỗ hiện số là contacts-grid.tsx:867 và owner-part.tsx:112, cả hai đều dùng hàm này; dạng viết liền chỉ nằm ở `href="tel:…"`, không phải chữ của trang. Nếu lần tìm làm lộ số đủ ra màn thì chữ là «0900 000 021», biểu thức không khớp và bài vẫn xanh. Bài không có đối chứng dương nào (chẳng hạn bấm «Hiện số» rồi thấy biểu thức khớp). pha.mjs cũng không có bản phá cho điều này: bản phá «reveal mark written» chỉ đo sổ dấu xem số. Bài anh em tests/e2e/ket-ban.spec.ts bỏ dấu cách và dấu chấm (`words.replace(/[ .]/g, "")`) trước khi so `\d{10}`, tức là đã biết số được viết có dấu cách.

5. `tests/e2e-db/ket-ban-chua-noi.spec.ts:38` — severity medium, source: measurement.
   `doorsRefuse` chỉ đòi `answer.status >= 400` và không có `taskId`, không ghim `why` là `expired` hay `not-connected`. Lời gọi `/invitations` dùng `talk` do `invited(page, n)` trả về, tức là cuộc vừa được mời xong ở ngay đầu bài. Cuộc ấy bị `app.messaging_invite_refusal` từ chối bằng `asked` (khoá 30 ngày) kể cả khi Zalo đang nối. Bỏ việc xét trạng thái kết nối ở riêng cửa mời thì assert này vẫn xanh, nên nó không chứng minh lời hứa của E6 «ở cả ba trạng thái ba cửa trả từ chối». Trạng thái thứ ba (chưa từng nối) cũng vậy: tests/db/ket-ban-api.db.test.ts:509-512 gọi `invite` với `conversationId: randomUUID()`, một cuộc không tồn tại nên luôn ra 403 dù đã nối hay chưa, và cũng chỉ so `>= 400`. Không ca nào có đối chứng dương là cùng thân lời gọi ấy được nhận khi đang nối. Cùng dạng ở tests/e2e-db/ket-ban-da-moi.spec.ts:109 («sent to the old number»): cuộc cũ ấy vừa được mời nên bỏ kiểm số đổi thì vẫn bị `look-first` từ chối, và assert không ghim `number-changed`. Lý do đúng hiện chỉ được ghim ở people-http.test.ts trên cơ sở dữ liệu giả, và ở ket-ban.db.test.ts cho ca số đổi.

6. `tests/e2e/ket-ban.spec.ts:606` — severity medium, source: measurement.
   E10 hứa mọi trạng thái `zalo-*` của sổ màn, trên màn khai nó, × 4 khổ × sáng, tối: axe 0 vi phạm, không tràn, vùng bấm từ 44 px. `STATES` (tests/e2e/ket-ban-trang-thai.ts) ghi là «one for each row of the table» nhưng là danh sách gõ tay. Không assert nào so tập khoá của nó với `design/screens/*.yaml` hay với bảng trong design.md, và trường `row` (tên trạng thái trong bảng) không được đọc ở bất cứ đâu. Chỗ hở có thật: design/screens/inbox.yaml:58-59 khai `zalo-other-contact` và `zalo-not-found`, design.md:351-352 có dòng cho cả hai, nhưng hai mục này trong `STATES` không có `inbox`. Vì thế `placesOf` không đưa chúng vào Hộp thư ở vòng «every state says the same words» lẫn vòng «axe, light/dark», và bài «the row of the inbox» bỏ qua chúng bằng `continue`. Chỉ còn bài «already looked up from another screen» (quanh dòng 606) đo chúng ở Hộp thư, và bài ấy chỉ so câu và tên nút: không axe, không `overflow`, không `short` (44 px), không chế độ tối. Bài vẫn xanh khi thiếu, và sẽ vẫn xanh khi sổ màn thêm trạng thái mới.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
