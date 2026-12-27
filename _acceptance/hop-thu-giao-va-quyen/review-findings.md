# Review findings: hop-thu-giao-va-quyen — round 2

## Trong hợp đồng

- **Lời báo muộn của hộp «Mở khoá gửi» nêu tên người trong cuộc cả khi trang đã sang người khác hay sàn khác, bỏ qua chốt drafts.held mà ô soạn tin đang dùng** — `src/modules/messaging/ui/inbox/unlock.tsx:132` · medium · AC: AC-3
  Mã mới của vòng này: khi hộp đã đóng hay đã rời trang mà lần ghi hỏng, confirm() gọi notifyResult({ message: inTalkWith(name, stoppedLater(end.why)) }), với name là tên người trong cuộc. Chỗ này không hỏi phiên còn là của người đã bấm hay không.  Module đã có mẫu cho đúng việc này. write-box.tsx dòng 96 chỉ báo khi `seen.current !== pane && drafts.held`. write-box.test.tsx khoá luật ấy bằng hai ca: «the page is another person's or another company's by then: the owner is not named» và «the server says the session is somebody else's: the owner is not named».  Kịch bản 1: Trưởng nhóm bấm «Đúng là họ nhắn», đóng hộp, rồi đổi sàn (company-switch.tsx dùng router.refresh) hay đăng xuất (account-menu.tsx dùng router.replace("/login")) trước khi có câu trả lời. Cả hai là chuyển trang mềm nên promise vẫn chạy, và Toaster nằm ở src/app/layout.tsx nên còn sống. Khi lần ghi hỏng, still() là false (useOpenings tự turn lúc unmount), nên góc màn của sàn mới hay trang đăng nhập hiện «Cuộc trò chuyện với <tên chủ nhà của sàn trước>: …». settle() còn thử lại hai lần khi mất mạng nên khoảng chờ dài thêm.  Kịch bản 2: máy chủ trả ANOTHER_OWNER. askFor gỡ hết dữ liệu khỏi trang và gọi drafts.clear(), nhưng settle trả why = "another-owner", stoppedLater rơi vào default, và tên vẫn được nêu cho tới khi trang tải lại.  Hậu quả: tên liên hệ của một sàn hiện ở phiên của sàn khác hay người khác, trái với điều module đang giữ (press.ts: `leave` gỡ khỏi trang mọi thứ đã đọc). unlock.test.tsx không có ca nào cho phiên đã đổi; ca «the page is left with the dialog open: told as well» còn đòi báo sau khi unmount mà không phân biệt vì sao trang bị rời.  Cách sửa: lấy useDrafts() và chỉ báo khi drafts.held, như write-box; thêm hai ca tương ứng.
- **The unlock dialog asks about 1970 when the stranger's own messages have passed 30 days: a null wroteAt becomes the epoch** — `src/modules/messaging/unlock-store.ts:54` · medium · AC: AC-12
  Found by reading the code; I did not run it against a database, because the lane Postgres containers were in use.  app.messaging_call_card (076) returns 'wroteAt' as `select max(e.wrote_at) ... where e.kind = 'in'`. That is null when the conversation has no 'in' line left. readCallCard types the field as a non-null string and runs `new Date(card.wroteAt).toISOString()`. `new Date(null)` does not throw; it gives 1970-01-01T00:00:00.000Z.  How to reach it: 1. A stranger X, not attached and not saved, writes on day 0. 2. The brokerage answers on day 10. 3. On day 12 somebody records the number X gave. It belongs to owner A and was in the book before day 0, so the conversation locks as `claimed-owner`. The lookup finds nobody. 4. On day 31 app.messaging_tidy deletes X's 'in' line, line by line on arrived_at. The 'out' line of day 10 stays, so the conversation still exists and is still listed. last_in_seq and started_at stay on the conversation row, so messaging_judge still says locked and messaging_callable still returns a sure number. 5. The team lead opens «Mở khoá gửi». askSentence then tells them to ask the owner «... có nhắn cho sàn qua Zalo lúc 08:00 1/1/1970 không?» (the epoch in Vietnam time).  AC-12 requires the hour of X's latest message in this question, and its coverage axis names «người lạ im quá 30 ngày». The owner can only answer no to this question, or the lead confirms on a false premise. The missing value is turned into a plausible-looking date with no error. The existing 30-day test in giao-xac-nhan.db.test.ts keeps one 'in' line and expects no-sure-number, so it does not reach this case.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **077 viết lại tại chỗ luật «ai là chủ nhà, ai chỉ mua» thay vì dùng app.messaging_only_buys, và hai bản đã lệch nhau**
  Người dùng thấy gì: Một khách mua từng được gộp với một liên hệ cũ chỉ đứng tên một căn đã gỡ có thể được màn nói là chủ nhà, trong khi tìm và mời trên Zalo lại từ chối vì coi là khách mua.
  Căn cứ: Chỉ xảy ra ở một ca gộp hiếm, hậu quả là hai chỗ nói khác nhau và phía tìm, mời vẫn nghiêng về an toàn, nên ghi lại là đủ cho bản này.
  file: `db/migrations/077_so_tu_khai_la_cua_ai.sql`
  severity: low
  Đề xuất: known-limits

- **Saving a stranger answers {saved: true} and drops the typed name and contact type when the conversation was already saved with the same number**
  Người dùng thấy gì: Khi hai người cùng lưu một người lạ, hoặc bấm lưu lại sau khi sửa tên, màn có thể báo đã lưu tên vừa gõ trong khi Liên hệ vẫn giữ tên và loại của lần lưu đầu.
  Căn cứ: Khung thời gian hẹp và người dùng thấy, sửa được ở Liên hệ, không lộ dữ liệu; nhưng lời báo sai nên cần ghi rõ cho người ký biết.
  file: `src/modules/messaging/sender-store.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 - Assertion âm tính một mình: ca cách ly của app.messaging_claimed_is trong cach-ly.sql luôn xanh, vì cuộc mẫu không có số tự khai**
  Người dùng thấy gì: Người dùng hiện không gặp gì; một phép kiểm việc sàn này không hỏi được số của sàn khác không đo được điều nó nói, dù điều ấy còn được đo ở chỗ khác.
  Căn cứ: Không có dữ liệu nào lộ theo finding và còn lưới kiểm khác, nên ghi lại để làm chặt sau.
  file: `db/tests/cach-ly.sql`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 - Assertion âm tính một mình: các phép đếm «0 lời gọi tới Zalo» của E5, E7, E9, E13 vẫn chốt sau asked(2), mốc chờ mà chính vòng này ghi là đếm sót**
  Người dùng thấy gì: Người dùng hiện không gặp gì; nếu sau này có một tin lọt đi muộn, vài phép kiểm có thể không phát hiện ra.
  Căn cứ: Đây là độ chặt của phép kiểm, chưa thấy lỗi nào ở sản phẩm, nên ghi lại và làm chặt khi đụng tới.
  file: `tests/e2e-db/giao-khong-gui.ts`
  severity: low
  Đề xuất: known-limits

- **Module messaging đọc thẳng bảng contacts và listing_owners của module contacts, và chép lại luật «chỉ mua» (r1)**
  Người dùng thấy gì: Hôm nay người dùng chưa thấy gì khác. Về sau, nếu có người chỉ đi thuê trong Liên hệ, màn có thể coi họ là tìm được trên Zalo trong khi hệ thống lại từ chối.
  Căn cứ: Hậu quả hiện chưa lộ ra màn vì dữ liệu mẫu chưa có người chỉ đi thuê, không mất dữ liệu; rủi ro là các bản chép của cùng một luật lệch dần nếu để lâu.
  file: `src/modules/messaging/relation-store.ts`
  severity: medium
  Đề xuất: known-limits

- **Cửa sửa số tự khai cho dò số trong sổ của sàn mà không có giới hạn lượt như cửa tra số của Liên hệ (r1 · tệp đã đổi)**
  Người dùng thấy gì: Một người được giao cuộc của người lạ có thể thử hết số này tới số khác để biết số nào đang có trong sổ của sàn, là của chủ nhà hay khách mua, mà không bị chặn lượt.
  Căn cứ: Đây là rủi ro lộ thông tin trong sổ khách cho người trong sàn, người dùng không tự gỡ được, nên đáng làm thành một việc riêng thay vì chỉ ghi nhận.
  file: `src/modules/messaging/sender-store.ts`
  severity: medium
  Đề xuất: new-contract

- **Giao cuộc tự viết lại vòng gọi lại thay vì dùng settle, nên báo «chưa giao được» khi thật ra chưa biết (r1)**
  Người dùng thấy gì: Khi mạng chập chờn đúng lúc giao cuộc, rồi phiên hết hạn hay quyền đổi, màn có thể nói «chưa giao được» trong khi cuộc đã được giao.
  Căn cứ: Cần hai sự cố trùng nhau mới gặp, không mất dữ liệu, và người dùng tải lại trang là thấy đúng ai đang phụ trách.
  file: `src/modules/messaging/ui/inbox/in-charge.tsx`
  severity: medium
  Đề xuất: known-limits

- **Tên người lạ không bị chặn ký tự NUL ở cửa lưu liên hệ, khác hai cửa ghi chữ còn lại của module (r1)**
  Người dùng thấy gì: Nếu tên người lạ lẫn một ký tự vô hình đặc biệt, bấm lưu sẽ báo lỗi chung là chưa rõ đã lưu chưa, trong khi thật ra chưa lưu.
  Căn cứ: Gần như không ai gõ được ký tự này trong thực tế, không mất hay lộ dữ liệu, và xoá đi gõ lại tên là lưu được.
  file: `src/modules/messaging/sender-http.ts`
  severity: low
  Đề xuất: wont-fix

- **Ontology của ListingOwner và MessagingChannel đổi nhưng trang wiki của hai thực thể không cập nhật (r1)**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì khác. Người đọc tài liệu nội bộ sẽ không thấy hai thay đổi mới ở trang mô tả chủ nhà của căn và kênh nhắn tin.
  Căn cứ: Chỉ là thiếu tài liệu nội bộ, không ảnh hưởng dữ liệu hay màn hình, và bổ sung sau rất rẻ.
  file: `ontology/entities/ListingOwner.yaml`
  severity: low
  Đề xuất: known-limits

- **Đóng hộp «Mở khoá gửi» khi đang ghi mà lần ghi hỏng thì không báo gì (r1 · tệp đã đổi)**
  Người dùng thấy gì: Trưởng nhóm bấm «Đúng là họ nhắn» rồi đóng hộp ngay; nếu lần ghi hỏng thì không có lời báo nào, dấu hiệu duy nhất là cuộc vẫn đang khoá.
  Căn cứ: Chỉ xảy ra khi đóng hộp đúng lúc đang ghi mà lại gặp lỗi, cuộc vẫn khoá nên không có tin nào đi nhầm, và mở hộp bấm lại được.
  file: `src/modules/messaging/ui/inbox/unlock.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 - Assertion âm tính một mình: E10 quét nhật ký dịch vụ và câu trả lời cho dịch vụ mà không có đối chứng dương trên chính hai luồng ấy (r1)**
  Người dùng thấy gì: Chưa thấy người dùng gặp gì. Phép kiểm rằng nội dung nội bộ không lọt vào nhật ký của dịch vụ Zalo có thể vẫn báo đạt ngay cả khi nó không đọc được gì.
  Căn cứ: Không có bằng chứng lộ dữ liệu, nhật ký phía sản phẩm đã được đo riêng, và làm chặt phép kiểm sau này không tốn nhiều.
  file: `tests/e2e-db/giao-du-lieu.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
