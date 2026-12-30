# Review findings — gui-can-qua-zalo-cua-san (round 1)

## Trong hợp đồng

- **ontology/ConversationCard.yaml does not declare the two new columns, and its rules contradict migration 086** — `ontology/entities/ConversationCard.yaml:39` · medium · AC: AC-9
  AGENTS.md: "Do not add a new entity, relation or rule to the code without adding it to ontology/ in the same change", and "an entity's behaviour changed -> update wiki/entities/<entity>.md". db/migrations/086_gui_can_qua_zalo.sql adds the columns conversation_cards.for_buyer and conversation_cards.moved, allows up to ten cards per buyer message, and lets BuyerAgent and TeamLead write cards for units they do not keep, through sendListings. The diff of this YAML only adds the `vong_doi` block. As a result: (1) `forBuyer` and `moved` are missing from properties and not_set, so the generated ConversationCard type lacks them too; (2) the rule `card-only-of-ones-own-unit` still says "Only a list agent attaches one, only a unit in their own name whose owner is the person of the conversation", which is now false; (3) the entity description still says it is the unit a list agent attached to a message to its owner; (4) the new block says `them: { co: attachUnitCard }` and leaves out sendListings, which also creates cards; (5) the rules numbered 1..n without a gap, one unit once per message, and at most ten are declared nowhere here. wiki/entities/conversation-card.md and the ConversationCard glossary entry still describe only the owner case. The contract's AC-9 asks for relations, actions and life cycle to be fully declared. ontology/ is the source of truth, so the next person to touch this table will follow a wrong rule.
- **Ngăn gửi không bao giờ nêu được căn nào làm tin không đi: so với lý do "unit-moved" mà máy chủ không trả cho tin gửi khách** — `src/modules/messaging/ui/send/lane.tsx:365` · high · AC: AC-3
  Sau khi bấm «Gửi», nếu tin dừng vì căn đổi trong lúc chờ, `send()` chỉ gọi `movedOf()` khi `came.why === "unit-moved"`. Với tin gửi khách, lý do ấy không xảy ra. `app.messaging_refusal` (081, dòng 177-182) chỉ trả 'unit-moved' khi `conversation_entries.listing_id` khác null, tức tin hỏi chủ nhà của ZL-5; `sendUnits` gọi `placeTask` không có `listingId`, nên cột ấy null. Thẻ gửi khách đi qua `app.unit_card_refusal_at_grant` -> `app.unit_buyer_refusal` (086_gui_can_qua_zalo.sql, dòng 144-173), chỉ trả 'unit-not-active' | 'unit-not-ready' | 'unit-changed'. Lúc dịch vụ nhận việc (073, dòng 672-675), lý do này được chuyển nguyên vào `messaging_end_task`, rồi `messaging_read_task` trả nguyên `v_task.why` cho trình duyệt. tests/db/gui-can-zalo-so-can.db.test.ts dòng 306-314 cũng xác nhận ba giá trị này.  Kịch bản: K gửi 3 căn, dịch vụ chưa nhận, một căn đổi giá. `GET /tasks/<id>` trả `{state:"not-done", why:"unit-changed"}`; điều kiện sai nên `changed = []`, `GET /sent/<entry>` không được gọi, và chân ngăn hiện câu chung của ZL-7 «Chưa đi: căn vừa đổi.» (hoặc «Chưa đi: căn không gửi được nữa. Không còn đang chào.») mà không nói căn nào trong 3 đến 10 căn. Nhánh `C.notSentMoved(told.changed)` là mã chết trong thực tế, trái AC-3 («người trong sàn thấy đúng căn nào»).  Test không bắt được vì tests/gui-can-zalo-loi-gui.test.tsx dòng 364 giả lập `why: "unit-moved"`, giá trị máy chủ thật không gửi cho loại tin này. Dữ liệu mẫu src/modules/messaging/sent-sample.ts dòng 20 và 46 cũng dùng giá trị sai đó. Cách sửa: nhận ba lý do 'unit-changed', 'unit-not-active', 'unit-not-ready' ở điều kiện này, và cho test dùng đúng giá trị của cơ sở dữ liệu.
- **Hình 5 (tuyên quét lớp, chỉ có điểm-case): «làm trọn bằng bàn phím» của AC-9/E9 không đi việc nào của ngăn gửi** — `tests/e2e/gui-can-zalo-bon-kho.spec.ts:158` · high · AC: AC-9
  evals.yaml E9 (dòng 102) tuyên «sáu việc làm trọn bằng bàn phím». contract.md AC-9 (dòng 47) kể: chọn khách, lưu khách, tìm, kết bạn, bỏ căn, sửa lời nhắn, gửi. E9 chỉ chạy tests/gui-can-zalo-bang.test.ts và tests/e2e/gui-can-zalo-bon-kho.spec.ts (rang/chay.sh dòng 37 và 65). Bài bàn phím duy nhất ở đó là dòng 158-180 «the keyboard alone: open a message, read it, go to the conversation»: nó mở SENT_STATES["ST-sent-ready"], tức màn «Đã gửi», rồi mở một dòng và bấm «Mở cuộc trò chuyện». Không việc nào trong danh sách đã tuyên được đi bằng bàn phím, cũng không có bảng việc viết trước để số assert bằng số việc. Trong các bài gui-can-zalo e2e khác, page.keyboard chỉ xuất hiện một lần (phím Escape đóng bộ lọc, gui-can-zalo-da-gui.spec.ts dòng 87). Ngăn gửi hỏng bàn phím hoàn toàn thì E9 vẫn xanh.
- **Hình 5 (tuyên quét lớp, thiếu phần tử): E9 tuyên «Gửi» nằm trong khung nhìn ở 360 và 414 nhưng không assert nào đo vị trí** — `tests/e2e/gui-can-zalo-bon-kho.spec.ts:54` · medium · AC: AC-9
  evals.yaml E9 (dòng 102): «ở 360 và 414 mọi nút của ngăn cao từ 44 px và «Gửi» nằm trong khung nhìn»; AC-9: «Gửi» luôn trong tầm nhìn. Khối đo cho điện thoại (dòng 53-64) chỉ lọc getBoundingClientRect().height < 44; dòng 51 chỉ đo bề rộng trang (scrollWidth trừ clientWidth). Grep toBeInViewport, innerHeight, getBoundingClientRect trên mọi tệp gui-can-zalo của tests/e2e, tests/e2e-db và tests/ chỉ ra hai chỗ: chiều cao nút (dòng 61) và bề rộng cột (dòng 129). Nửa sau của lời hứa không có phép đo: nút «Gửi» bị đẩy khỏi màn điện thoại thì bài vẫn xanh.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The new rule "a unit sent in a buyer message cannot be removed" is not in the Listing ontology**
  Người dùng thấy gì: Người dùng không thấy gì khác: căn đã gửi cho khách vẫn không xoá được. Chỉ tài liệu mô tả nghiệp vụ còn ghi luật cũ, chưa nhắc trường hợp gửi qua Zalo của sàn.
  Căn cứ: Không ảnh hưởng người dùng, không lộ hay mất dữ liệu, sửa sau rẻ vì chỉ là câu chữ mô tả.
  file: `ontology/entities/Listing.yaml`
  severity: medium
  Đề xuất: known-limits

- **"Soạn lại" is gated on createShareLink, not sendListings, so a list agent gets a button that does nothing**
  Người dùng thấy gì: Đầu chủ đọc được một tin gửi khách chưa đi trong Hộp thư có thể thấy nút «Soạn lại»; bấm vào chỉ về Bảng hàng, không mở ngăn và không có lời giải thích.
  Căn cứ: Chỉ xảy ra khi Trưởng nhóm đã gắn tin ấy về việc bán, không gửi nhầm và không lộ dữ liệu; người dùng chỉ gặp một nút không có tác dụng.
  file: `src/modules/messaging/ui/sent/card-lines.tsx`
  severity: medium
  Đề xuất: known-limits

- **The 2,000-character message limit is defined a second time, in the sharing module**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì. Nếu sau này đổi độ dài tối đa của tin, ngăn gửi có thể vẫn chặn theo số cũ.
  Căn cứ: Chưa gây hậu quả nào, không liên quan dữ liệu, sửa sau rẻ.
  file: `src/modules/sharing/units-message.ts`
  severity: low
  Đề xuất: known-limits

- **Lời nhắn đang gõ ở thẻ «Chép hoặc chia sẻ» bị xoá mất khi tin gửi trước đó báo xong**
  Người dùng thấy gì: Trong lúc tin đang gửi, nếu chuyển sang «Chép hoặc chia sẻ» và sửa lời nhắn thì khi tin gửi xong, chữ vừa gõ bị thay bằng câu có sẵn mà không báo.
  Căn cứ: Mất vài dòng chữ gõ lại được, chỉ xảy ra trong khoảng chờ ngắn, không gửi sai cho khách và không lộ dữ liệu.
  file: `src/modules/messaging/ui/send/lane.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét từng cột, có phần tử rỗng): sáu cột của căn được «đổi» từ null sang null**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Vài thông tin nội bộ của căn chưa được thử thật, nên nếu đổi chúng làm tin bị dừng oan thì hiện không bài kiểm nào báo.
  Căn cứ: Nếu có lỗi thì chỉ là tin không đi và gửi lại được, khách không nhận sai và không lộ dữ liệu; bổ sung phép thử sau rẻ.
  file: `tests/db/gui-can-zalo-so-can.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp ở hai lúc, thiếu nửa ma trận): lúc đang chờ không thử 15 cột còn lại của danh mục**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Chưa thử việc sửa những thông tin danh mục mà khách không thấy trong lúc tin đang chờ gửi có làm tin bị dừng oan hay không.
  Căn cứ: Khoảng chờ chỉ chừng một phút, xấu nhất là tin không đi và gửi lại được, không lộ dữ liệu.
  file: `tests/db/gui-can-zalo-so-can.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, chỉ có điểm-case): «lọc và sắp xếp từng cột» của E7 chỉ sắp 3 trên 6 cột và lọc 1 cột**
  Người dùng thấy gì: Chưa thấy lỗi nào. Một số cột của màn «Đã gửi», như «Khách trả lời», chưa được thử lọc hay sắp xếp, nên nếu thứ tự sai thì chưa bài kiểm nào báo.
  Căn cứ: Nếu sai thì chỉ là thứ tự hiển thị, dữ liệu không mất hay lộ, người dùng xem lại bằng cột khác được, sửa và thử thêm sau rẻ.
  file: `tests/e2e-db/gui-can-zalo-da-gui.spec.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
