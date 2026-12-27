# Review findings: hop-thu-giao-va-quyen — round 1

## Trong hợp đồng

- **Số của khách mua bị báo là số của chủ nhà, kèm tên, khi cuộc của người lạ thuộc tài khoản Zalo trước của sàn** — `src/modules/messaging/sender-store.ts:102` · medium · AC: AC-7
  `whose()` chỉ trả `{known:"buyer"}` khi `!why && holder.buys`, tức là coi mọi `why` khác null là «số này của một chủ nhà». Nhưng `app.conversation_lock` còn trả ba lý do không phải khoá: `never-wrote`, `number-changed`, `old-account` (chính `lock.ts` ghi «not a lock»).  Với người lạ (contact_id null) ở tài khoản Zalo cũ, `messaging_judge` (076) đặt `ground := null` vì `v_talk.account is distinct from v_account`, rồi `why := 'old-account'`, không xét số ấy là của ai.  Kịch bản: X nhắn khi sàn dùng số Zalo thứ nhất, sau đó sàn đổi số. Trưởng nhóm mở cuộc của X. View có `block = "old-account"` nên không có `lock`, và SenderStrip vẫn đưa nút «Lưu thành liên hệ» (`offered = !sender.saved && !lock`) cùng nút sửa số tự khai. Trưởng nhóm gõ một số đang là của khách mua K: `createContact` trả `taken`, `messaging_claim` trả `saved`, rồi `whose()` có `why = "old-account"`, bỏ qua nhánh buyer và rơi xuống `return { known: "owner", name: <tên K> }`. Màn nói «Số này đã có trong sàn, là của [tên khách mua]». Người được giao cuộc (Đầu chủ F) thì nhận «Nhờ Trưởng nhóm gắn», trong khi bản này không gắn được khách mua. PATCH sửa số (`correctNumber`) đi cùng đường.  Điều này trái AC-7: «số của khách mua thì nói rõ là chưa gắn được ở bản này, không nêu tên». `knownSentence` không chặn được vì `known` đã là `owner`. Ca kiểm khách mua ở tests/db/giao-cua.db.test.ts dòng 217 mong `{known:"buyer"}`; tôi không thấy ca nào cho cuộc ở tài khoản cũ.  Cách sửa: quyết định buyer theo việc `why` có phải lý do trỏ vào chủ nhà không (ví dụ `(!why || !isLock(why)) && holder.buys`), không theo `why` rỗng.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Module messaging đọc thẳng bảng contacts và listing_owners của module contacts, và chép lại luật «chỉ mua»**
  Người dùng thấy gì: Hôm nay người dùng chưa thấy gì khác. Về sau, nếu có người chỉ đi thuê trong Liên hệ, màn có thể coi họ là tìm được trên Zalo trong khi hệ thống lại từ chối.
  Căn cứ: Hậu quả hiện chưa lộ ra màn vì dữ liệu mẫu chưa có người chỉ đi thuê, không mất dữ liệu; rủi ro là các bản chép của cùng một luật lệch dần nếu để lâu.
  file: `src/modules/messaging/relation-store.ts`
  severity: medium
  Đề xuất: known-limits

- **Cửa sửa số tự khai cho dò số trong sổ của sàn mà không có giới hạn lượt như cửa tra số của Liên hệ**
  Người dùng thấy gì: Một người được giao cuộc của người lạ có thể thử hết số này tới số khác để biết số nào đang có trong sổ của sàn, là của chủ nhà hay khách mua, mà không bị chặn lượt.
  Căn cứ: Đây là rủi ro lộ thông tin trong sổ khách cho người trong sàn, người dùng không tự gỡ được, nên đáng làm thành một việc riêng thay vì chỉ ghi nhận.
  file: `src/modules/messaging/sender-store.ts`
  severity: medium
  Đề xuất: new-contract

- **Giao cuộc tự viết lại vòng gọi lại thay vì dùng settle, nên báo «chưa giao được» khi thật ra chưa biết**
  Người dùng thấy gì: Khi mạng chập chờn đúng lúc giao cuộc, rồi phiên hết hạn hay quyền đổi, màn có thể nói «chưa giao được» trong khi cuộc đã được giao.
  Căn cứ: Cần hai sự cố trùng nhau mới gặp, không mất dữ liệu, và người dùng tải lại trang là thấy đúng ai đang phụ trách.
  file: `src/modules/messaging/ui/inbox/in-charge.tsx`
  severity: medium
  Đề xuất: known-limits

- **Tên người lạ không bị chặn ký tự NUL ở cửa lưu liên hệ, khác hai cửa ghi chữ còn lại của module**
  Người dùng thấy gì: Nếu tên người lạ lẫn một ký tự vô hình đặc biệt, bấm lưu sẽ báo lỗi chung là chưa rõ đã lưu chưa, trong khi thật ra chưa lưu.
  Căn cứ: Gần như không ai gõ được ký tự này trong thực tế, không mất hay lộ dữ liệu, và xoá đi gõ lại tên là lưu được.
  file: `src/modules/messaging/sender-http.ts`
  severity: low
  Đề xuất: wont-fix

- **Ontology của ListingOwner và MessagingChannel đổi nhưng trang wiki của hai thực thể không cập nhật**
  Người dùng thấy gì: Người dùng sản phẩm không thấy gì khác. Người đọc tài liệu nội bộ sẽ không thấy hai thay đổi mới ở trang mô tả chủ nhà của căn và kênh nhắn tin.
  Căn cứ: Chỉ là thiếu tài liệu nội bộ, không ảnh hưởng dữ liệu hay màn hình, và bổ sung sau rất rẻ.
  file: `ontology/entities/ListingOwner.yaml`
  severity: low
  Đề xuất: known-limits

- **Đóng hộp «Mở khoá gửi» khi đang ghi mà lần ghi hỏng thì không báo gì**
  Người dùng thấy gì: Trưởng nhóm bấm «Đúng là họ nhắn» rồi đóng hộp ngay; nếu lần ghi hỏng thì không có lời báo nào, dấu hiệu duy nhất là cuộc vẫn đang khoá.
  Căn cứ: Chỉ xảy ra khi đóng hộp đúng lúc đang ghi mà lại gặp lỗi, cuộc vẫn khoá nên không có tin nào đi nhầm, và mở hộp bấm lại được.
  file: `src/modules/messaging/ui/inbox/unlock.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 - Assertion âm tính một mình: E10 quét nhật ký dịch vụ và câu trả lời cho dịch vụ mà không có đối chứng dương trên chính hai luồng ấy**
  Người dùng thấy gì: Chưa thấy người dùng gặp gì. Phép kiểm rằng nội dung nội bộ không lọt vào nhật ký của dịch vụ Zalo có thể vẫn báo đạt ngay cả khi nó không đọc được gì.
  Căn cứ: Không có bằng chứng lộ dữ liệu, nhật ký phía sản phẩm đã được đo riêng, và làm chặt phép kiểm sau này không tốn nhiều.
  file: `tests/e2e-db/giao-du-lieu.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
