# Review findings: so-co-zalo-va-ket-ban (round 2)

## Trong hợp đồng

- **Lần tìm số thứ nhất không thấy ai lại được ghi là «đã tìm lại» người ở số thứ hai, nên cửa mời mở lại và chủ nhà có thể nhận hai lời mời** — `db/migrations/073_quan_he_zalo.sql:281` · medium · AC: AC-5
  Trong app.messaging_note_lookup, nhánh `if not v_task.found` lấy cuộc trò chuyện chưa khoá được tìm gần nhất của liên hệ rồi đặt looked_at = v_task.ended_at. Nhánh này không xét số vừa tìm có phải số đã dẫn tới người ấy hay không.  Cửa của khối kết bạn (people-http.ts, lookContact) luôn chỉ hỏi số đầu tiên: `const [phone] = await readContactPhones(...)`.  Kịch bản: chủ nhà có hai số P1 và P2, người Zalo U được thấy qua P2. Lời mời tới U đã đi quá 30 ngày, hoặc kết thúc «chưa rõ». Màn đòi tìm lại trước khi mời. Người dùng bấm «Tìm trên Zalo», sàn hỏi P1 và không thấy ai, nhưng looked_at của U vẫn được cập nhật.  Sau đó app.messaging_invite_refusal cho qua ở cả hai trường hợp: - 'went': looked_at đã sau ngày thứ 30, và found_at < looked_at nên không trả 'asked', hàm trả null. - 'unclear': looked_at > ended_at nên không trả 'look-first', hàm trả null.  Màn vì vậy mở lại nút «Kết bạn» dù Zalo chưa hề được hỏi lại về U, và lời mời thứ hai có thể tới cùng một người. Phép chặn 'look-first' của AC-5 mất tác dụng ở đây.  Tôi xác nhận bằng đọc mã, chưa dựng lại. contract.md (commit 098c0328f) đã khai chỗ này là giới hạn đã biết của AC-5; lỗi vẫn còn nguyên trong mã. Hướng sửa: chỉ cập nhật looked_at của cuộc khi biết số vừa tìm là số của người ấy, hoặc khi liên hệ chỉ có một số.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Ontology vẫn khai luật `never-moves-by-itself` («chỉ chuyển khi Trưởng nhóm gộp») trong khi migration 073 đã thêm một lối chuyển khác**
  Người dùng thấy gì: Người dùng không thấy gì khác. Tài liệu nghiệp vụ còn ghi cuộc trò chuyện chỉ đổi liên hệ khi gộp, nên người làm hàng sau có thể hiểu sai ai nhận được tin và ghi chú cũ.
  Căn cứ: Hôm nay không mất hay lộ dữ liệu, sửa câu chữ rất rẻ, nhưng nên ghi lại để sửa trước khi hàng sau đụng vào phần Hộp thư.
  file: `ontology/entities/Conversation.yaml`
  severity: medium
  Đề xuất: known-limits

- **MessagingRelation khai quyền xem là `viewConversations`, trong khi luật theo dòng và cửa API dùng `findOwnerOnZalo`**
  Người dùng thấy gì: Hôm nay đúng người vẫn thấy đúng thứ được thấy. Khi sau này nới quyền xem Hộp thư cho Trưởng nhóm, tài liệu sẽ nói sai ai xem được quan hệ Zalo.
  Căn cứ: Không lộ dữ liệu lúc này, sửa rẻ, và chỉ thành vấn đề khi làm hàng mở quyền cho Trưởng nhóm.
  file: `ontology/entities/MessagingRelation.yaml`
  severity: low
  Đề xuất: known-limits

- **Nút gửi lời mời kết bạn lấy chữ từ khái niệm `SendInvite` của việc mời thành viên vào sàn**
  Người dùng thấy gì: Hôm nay nút vẫn ghi đúng chữ. Nếu sau này đổi chữ nút mời thành viên vào sàn thì nút gửi lời mời kết bạn cũng đổi theo ngoài ý muốn.
  Căn cứ: Hậu quả nhẹ, chỉ xảy ra khi có người đổi chữ kia, và sửa sau rất rẻ.
  file: `src/modules/messaging/ui/person/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích của `readTask` còn tả luật quyền cũ: xem được số chủ nhà là đọc được việc**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Người làm sau đọc ghi chú này có thể tưởng quyền xem việc tìm và mời rộng hơn thật.
  Căn cứ: Không lộ dữ liệu vì quyền thật vẫn đúng, sửa một câu ghi chú rất rẻ.
  file: `src/modules/messaging/tasks.ts`
  severity: low
  Đề xuất: known-limits

- **copyOf chép cả node_modules/.cache trong lúc phép khác đang ghi vào đó, nên các phép chạy cạnh nhau có thể đỏ oan**
  Người dùng thấy gì: Người dùng không gặp gì. Khi chạy nhiều phép kiểm cùng lúc, có thể thỉnh thoảng báo hỏng oan và phải chạy lại.
  Căn cứ: Chỉ gây báo hỏng nhầm chứ không cho lọt lỗi, chạy lại là qua.
  file: `_acceptance/so-co-zalo-va-ket-ban/rang/cay.mjs`
  severity: low
  Đề xuất: known-limits

- **Khẳng định phủ định đứng một mình (hình dạng 4): ca «the contacts» đòi «receiver changed while writing» không xảy ra, nhưng lần đọc lại danh sách không hề diễn ra**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Nhưng bài thử trên trình duyệt ở Liên hệ chưa thật sự chứng minh người nhận lời mời không đổi khi danh sách tải lại giữa lúc đang soạn.
  Căn cứ: Hành vi này vẫn có một bài thử khác đo, nên rủi ro thấp; người ký nên biết bằng chứng ở màn Liên hệ yếu hơn lời hứa và có thể bổ sung sau.
  file: `tests/e2e-db/ket-ban-mot-lan-bam.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Assert «có chuỗi» trong khi lời hứa là quan hệ giữa các giá trị (hình dạng 3): sáu chỗ «cùng câu, cùng ngày» chỉ được khớp từng chỗ với một mẫu chung**
  Người dùng thấy gì: Chưa thấy chỗ nào hiện sai. Nhưng nếu một màn hiện ngày mời khác các màn còn lại thì bài thử trên trình duyệt có thể không phát hiện.
  Căn cứ: Hậu quả nếu có chỉ là ngày hiển thị lệch, không gửi nhầm hay lộ dữ liệu, và siết bài thử sau cũng rẻ.
  file: `tests/e2e-db/ket-ban-da-moi.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Tuyên bố quét cả lớp nhưng chỉ có ca điểm (hình dạng 5): «Each frame is held against it» mà khung thiếu trong bảng được bỏ qua im lặng**
  Người dùng thấy gì: Người dùng không gặp gì. Một số ảnh chụp, gồm cả ba ảnh Hộp thư, không được máy tự so thẻ và nút với ảnh đã duyệt mà chỉ dựa vào người xem.
  Căn cứ: Các ảnh đã được soát cạnh ảnh duyệt trước vòng chấm, nên rủi ro nhẹ và bổ sung sau rất rẻ.
  file: `_acceptance/so-co-zalo-va-ket-ban/rang/anh.pw.ts`
  severity: low
  Đề xuất: known-limits

- **Chú thích của bảng MENUS bị tách khỏi bảng, nằm chồng lên chú thích của hàm aside() (r2)**
  Người dùng thấy gì: Người dùng không gặp gì. Chỉ người bảo trì công cụ chụp ảnh đối chiếu thấy một dòng ghi chú nằm lệch chỗ.
  Căn cứ: Không đụng tới sản phẩm, dữ liệu hay kết quả nghiệm thu, nên không đáng mở việc riêng.
  file: `_acceptance/so-co-zalo-va-ket-ban/rang/anh.pw.ts`
  severity: low
  Đề xuất: wont-fix

- **Các phép nay chạy cạnh nhau, nhưng bước chép cây của pha.mjs sao cả node_modules/.cache đang được máy chủ dev của phép khác ghi, nên có thể đỏ oan (r2)**
  Người dùng thấy gì: Người dùng không gặp gì. Người chạy nghiệm thu thỉnh thoảng có thể thấy một phép báo hỏng dù sản phẩm đúng, và phải chạy lại.
  Căn cứ: Hậu quả chỉ là mất thời gian chạy lại, lỗi theo hướng báo hỏng chứ không cho qua nhầm, không đụng dữ liệu người dùng; khả năng này mới được thử trên bản mô phỏng, chưa gặp trên chính bộ phép.
  file: `_acceptance/so-co-zalo-va-ket-ban/rang/cay.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): ON_THEIR_OWN tính năm trạng thái là «đã đo» trong khi chúng không qua phép 44 px, và gần như không qua phép tràn (r2)**
  Người dùng thấy gì: Ở năm tình huống hiếm (chưa nối Zalo, số gõ chưa đủ, ô ở bảng Liên hệ, người không giữ căn), chưa có phép kiểm tự động rằng màn điện thoại không bị tràn ngang hay nút đủ lớn để bấm. Nếu sau này bị hỏng, người dùng có thể gặp nút khó bấm hoặc trang phải cuộn ngang mà không ai được báo.
  Căn cứ: Chưa thấy hỏng thật, không mất hay lộ dữ liệu, chỉ là chỗ kiểm còn thiếu có thể bổ sung sau với chi phí thấp; người ký nên biết bằng chứng cho bốn khổ màn chưa trọn ở năm tình huống này.
  file: `tests/e2e/ket-ban.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): «Each frame is held against it before it is taken», nhưng khung không có trong bảng APPROVED được bỏ qua im lặng (r2)**
  Người dùng thấy gì: Người dùng không gặp gì trực tiếp. Một số ảnh đối chiếu, gồm các khung Hộp thư, bảng Liên hệ và bộ lọc, không được máy tự kiểm là đúng tình huống đã duyệt, nên người duyệt phải tự soi các ảnh ấy.
  Căn cứ: Ảnh vẫn được người xem trực tiếp và hợp đồng ghi đã soát đủ các khung, không đụng dữ liệu hay hành vi sản phẩm.
  file: `_acceptance/so-co-zalo-va-ket-ban/rang/anh.pw.ts`
  severity: low
  Đề xuất: known-limits

- **Ontology khai quyền xem MessagingRelation là viewConversations, trong khi luật dòng và cửa API dùng findOwnerOnZalo (r1)**
  Người dùng thấy gì: Hôm nay người dùng không thấy khác gì. Tài liệu mô tả ai được xem quan hệ kết bạn đang ghi khác luật thật, nên khi sau này nới quyền đọc Hộp thư, người làm tiếp có thể hiểu nhầm ai được thấy.
  Căn cứ: Chưa lộ dữ liệu vì hiện hai quyền cùng phạm vi người, sửa sau rẻ nhưng cần nhớ trước khi làm hàng nới quyền đọc Hộp thư.
  file: `ontology/entities/MessagingRelation.yaml`
  severity: low
  Đề xuất: known-limits

- **LIMITS.invitationsPerDay là bản chép không ai dùng của luật 20 lời mời mỗi ngày (r1)**
  Người dùng thấy gì: Người dùng không gặp gì: sàn vẫn bị chặn đúng ở lời mời thứ 21. Chỉ có rủi ro là lần sau đổi trần, một con số ghi ở chỗ khác bị bỏ quên.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, và dọn sau rất rẻ.
  file: `src/modules/messaging/service-protocol.ts`
  severity: low
  Đề xuất: known-limits

- **Nút gửi lời mời kết bạn lấy chữ từ nhãn của khái niệm khác (mời thành viên vào sàn) (r1)**
  Người dùng thấy gì: Nút hiện đúng chữ. Nếu sau này ai đổi chữ của việc mời thành viên vào sàn, nút gửi lời mời kết bạn cho chủ nhà sẽ đổi theo và sai nghĩa.
  Căn cứ: Hôm nay không sai gì trên màn, không đụng dữ liệu, sửa sau rẻ.
  file: `src/modules/messaging/ui/person/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): `noWholeNumber` tìm số viết liền trong khi màn viết số có dấu cách, nên không thể đỏ (r1)**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Nhưng nếu sau này việc tìm trên Zalo vô tình làm hiện đủ số chủ nhà, bài kiểm tự động sẽ không báo.
  Căn cứ: Số chủ nhà là dữ liệu cá nhân nên đáng ghi lại, nhưng hiện chưa có dấu hiệu lộ và bổ sung phép kiểm sau này rẻ.
  file: `tests/e2e-db/ket-ban-tim.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình, không ghim lý do): cửa mời «từ chối» khi hết phiên hay đã ngắt được đo trên người vốn đã bị từ chối vì lý do khác (r1)**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Nếu sau này việc chặn lời mời khi Zalo chưa nối, đã ngắt hay hết phiên bị hỏng, bài kiểm tự động có thể vẫn báo đạt.
  Căn cứ: Đây là thiếu sót của phép kiểm chứ chưa phải lỗi của sản phẩm, không mất hay lộ dữ liệu, bổ sung sau rẻ.
  file: `tests/e2e-db/ket-ban-chua-noi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): «mọi trạng thái zalo-* của sổ màn» không được đối chiếu với sổ, và hai trạng thái của Hộp thư lọt khỏi ma trận (r1)**
  Người dùng thấy gì: Hai tình huống trong Hộp thư (số không có Zalo, người đang gắn với liên hệ khác) chưa được kiểm về dễ đọc, tràn ngang, cỡ nút và chế độ tối. Người dùng điện thoại có thể gặp lỗi trình bày ở đó mà chưa ai biết.
  Căn cứ: Hậu quả nếu có chỉ là trình bày, không mất hay lộ dữ liệu, và bổ sung phép kiểm sau này rẻ.
  file: `tests/e2e/ket-ban.spec.ts`
  severity: medium
  Đề xuất: known-limits

## Chi tiết kỹ thuật (tra cứu cho các mục trên)

Mục 2, 3, 5 và 8 dưới đây nói cùng chỗ với các mục mang sang từ lượt trước, nên khi quyết chỉ cần tính một lần.

1. `ontology/entities/Conversation.yaml:67` — severity medium, source: conventions.
   Luật ở dòng 65-68 viết: «A conversation linked to a contact goes to another one only when a team lead merges the two contacts», `implemented_in: 072_hop_thu_zalo.sql`. Từ vòng này câu ấy sai.
   `app.messaging_attach(..., p_moves => true)` trong `db/migrations/073_quan_he_zalo.sql` (mục 8) chuyển cuộc sang liên hệ mới khi một Đầu chủ bấm tìm, nếu liên hệ cũ đã bị xoá khỏi sàn và không còn là chủ căn nào đang dùng (`app.messaging_contact_removed`). Hai nơi gọi là `messaging_take_result` và `messaging_link_found`. Tin, ghi chú nội bộ, quan hệ và lời mời đi theo mà không ai gộp.
   Quyết định 0102 gọi đây là «đúng một ngoại lệ». Cùng tệp YAML này, mô tả của `earlierContactIds` cũng nói cuộc rời đi vì liên hệ cũ «had been removed from the brokerage when it moved, or was merged», nên hai chỗ trong một tệp trái nhau. Phần Rules của `wiki/entities/conversation.md` cũng chỉ nói gộp liên hệ, không nói lối chuyển này.
   Vi phạm AGENTS.md: «Do not add a new entity, relation or rule to the code without adding it to `ontology/` in the same change» và «an entity's behaviour changed → update `wiki/entities/<entity>.md`». Ontology là nguồn chuẩn về nghiệp vụ. Người làm hàng sau (ZL-3 viết lại chính các hàm này) đọc luật ấy sẽ hiểu sai ai có thể nhận tin và ghi chú cũ.
   Hướng sửa: viết lại luật, nêu ngoại lệ và trỏ `implemented_in` tới 073; thêm một dòng ở trang wiki.

2. `ontology/entities/MessagingRelation.yaml:122` — severity low, source: conventions.
   `vong_doi.xem.co: viewConversations` không khớp với thứ thật sự gác việc đọc.
   - Luật `messaging_relations_read_by_permission` (073, viết lại ở `073_tinh_chu_nha_mot_lan.sql`) hỏi `app.allowed('findOwnerOnZalo') = 'own'`.
   - `ontology/actions.yaml` đặt `table messaging_relations select` và `GET /api/v1/messaging/relations/[contact]` dưới `findOwnerOnZalo`.
   - `people-http.ts` mở cửa `relation` bằng `findOwnerOnZalo`.
   Hôm nay hai quyền cùng phạm vi (Đầu chủ, own) nên chưa ai thấy thừa hay thiếu. Khi ZL-3 nới `viewConversations` cho Trưởng nhóm, ontology sẽ nói sai ai xem được quan hệ. Mục này đã có trong `review-findings.md` từ vòng 1 (đề xuất known-limits); đọc lại mã vòng này thì vẫn còn nguyên.

3. `src/modules/messaging/ui/person/copy.ts:27` — severity low, source: conventions.
   `send: LABELS.SendInvite.pref`. Ngoài mô-đun này, `SendInvite` chỉ được dùng ở màn Cài đặt › Thành viên (`src/app/(app)/settings/members/page.tsx:31`), tức là mời người vào sàn. AGENTS.md yêu cầu chữ trên màn lấy từ `ontology/labels.yaml` theo đúng khái niệm. Vòng này đã thêm khái niệm riêng `SendFriendInvitation` (chữ «Kết bạn»), nhưng nút gửi lại mượn khái niệm khác vì trùng chữ «Gửi lời mời». Ai đổi chữ của việc mời thành viên thì nút gửi cho chủ nhà đổi theo. Hôm nay chữ trên màn vẫn đúng. Mục này đã có trong `review-findings.md` từ vòng 1 (đề xuất known-limits); vẫn còn nguyên.

4. `src/modules/messaging/tasks.ts:55` — severity low, source: conventions.
   Chú thích viết: «Null for someone who neither placed the task nor may see the numbers of its contact». Migration 073 viết lại `app.messaging_read_task`: người không bấm thì phải đang giữ một căn của chủ nhà ấy (`messaging_still_allowed` với `messaging_task_action(kind)`). Chú thích trong SQL nói rõ «xem được số là chưa đủ». `ontology/actions.yaml` cũng đã gỡ hàm này khỏi `viewOwnerPhone` trong chính vòng này. `tasks.ts` nằm trong diff và là cửa mà các hàng sau dùng lại qua `server.ts`, nên chú thích sai về quyền đọc dữ liệu chủ nhà dễ dẫn người sau tới giả định quyền rộng hơn thật. Quyền thực tế ở cơ sở dữ liệu vẫn đúng; chỉ cần sửa câu chú thích.

5. `_acceptance/so-co-zalo-va-ket-ban/rang/cay.mjs:52` — severity low, source: bugs.
   copyOf() chạy `must("cp", ["-cR", ROOT/node_modules, ...])` trên toàn bộ node_modules, rồi mới xoá `.cache` trong bản chép.
   playwright.config.ts và playwright.db.config.ts đặt thư mục build của Next và tệp tạm ở node_modules/.cache/onehub-e2e và node_modules/.cache/onehub-e2e-db của chính cây ấy. Từ commit 1272d8e49 chỉ E6 còn `chay_rieng: true`, và chay.sh chỉ khoá theo từng Postgres (ba nhóm zl4, zl4b, zl4c). Vì vậy pha.mjs của một nhóm có thể chép cây đúng lúc nhóm khác đang chạy dev server ghi vào `.cache`.
   Tôi thử riêng hành vi của cp trên máy này: thư mục 3000 tệp, một tiến trình liên tục ghi tệp tạm rồi đổi tên. `cp -cR` thoát mã 1 với «No such file or directory» ở 7 trên 8 lần. Khi đó `must` ném lỗi và cả eval đỏ dù sản phẩm đúng. Tôi chưa dựng lại trên chính bộ phép này; lỗi chỉ gây báo hỏng oan, không cho qua nhầm.
   Hướng sửa: loại `.cache` ngay từ lúc chép (chép từng mục của node_modules trừ `.cache`) thay vì chép hết rồi xoá.

6. `tests/e2e-db/ket-ban-mot-lan-bam.spec.ts:58` — severity medium, source: measurement.
   Dòng 57-59 ghi «The list of the contacts reads itself again when the page comes back in front», rồi bắn window.dispatchEvent(new Event("focus")) và chờ at.w.asked(1). Trong src, nơi duy nhất nghe «focus» của window là src/modules/messaging/ui/channel-notice.tsx:46. Nó chỉ đọc trạng thái kênh cho Quản trị sàn, không đọc danh sách liên hệ. Lối đọc lại của màn Liên hệ (reread / door.refresh trong src/modules/contacts/ui/contacts-grid.tsx) chỉ chạy từ luồng xoá dữ liệu. at.w.asked(1) (hop-thu-san.ts:220) chỉ đếm số lần dịch vụ Zalo hỏi việc, không phải lần đọc của trang. Vì vậy các assert «không đổi» ở dòng 61-62 và phép so người nhận ở 66-69 chạy trên một trang chưa từng nhận người Y. Chúng xanh kể cả khi sản phẩm đổi người nhận lúc danh sách được đọc lại. Bài không có đối chứng dương: không chờ phản hồi GET /contacts, không chứng minh dữ liệu mới đã mang Y. NOT_FRIEND ở dòng 62 cũng đúng cho cả X lẫn Y (cùng relation «none»), và tên Zalo chỉ được so ở nhánh «the unit» (dòng 63). E3 hứa đúng ca này: «khi A soạn ở Liên hệ (danh sách đọc lại giữa lúc soạn)». Bài đơn vị person.test.tsx («another person is read behind the same owner») có đo hành vi này bằng cách gọi thẳng onList, nhưng ca trình duyệt thì không đo được.

7. `tests/e2e-db/ket-ban-da-moi.spec.ts:47` — severity low, source: measurement.
   Tên ca là «A and B read the same mark with the day and A's name, on both screens», và E4 hứa «sáu chỗ cùng câu «Đã mời kết bạn» kèm ngày và tên A». Dòng 47, 48, 52, 53 chỉ đòi từng chỗ toContainText(MARK) và chứa tên A, với MARK = /Đã mời kết bạn \d\d\/\d\d/ (ket-ban-san.ts:21). Câu đọc ở các chỗ không được so với nhau, và ngày không được so với ngày mời thật. Một chỗ hiện ngày khác hoặc ngày sai vẫn xanh. Hai chỗ ở Hộp thư có cùng hình dạng: tests/e2e-db/ket-ban-hop-thu.spec.ts, ca «read the same mark in the inbox», dòng 183-191. Phần đã được che: ket-ban-cung-luc.spec.ts dòng 59-61 so hai câu bằng nhau, nhưng chỉ giữa Bảng hàng của A và Liên hệ của B; trong các bài trình duyệt của E4, Hộp thư không được so với chỗ nào.

8. `_acceptance/so-co-zalo-va-ket-ban/rang/anh.pw.ts:122` — severity low, source: measurement.
   Chú thích trên bảng APPROVED nói «Each frame is held against it before it is taken». Nhưng asApproved có «if (said === undefined) return;», nên khung không có tên trong bảng được chụp mà không so gì và không báo. Năm khung được chụp trong chính tệp này không có mặt ở APPROVED lẫn MENUS: lh-bang, lh-loc, ht-thay, ht-soan, ht-moi. Như vậy cả ba khung của Hộp thư đều không được đối chiếu thẻ và nút với ảnh duyệt. Tệp cũng không có phép so nào giữa tập tên đã chụp với khoá của bảng, hay với con số 109 khung mà E10U nêu. Một khung mới, hoặc một tên gõ sai, sẽ rơi khỏi phép đối chiếu mà lượt chụp vẫn xanh.

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
