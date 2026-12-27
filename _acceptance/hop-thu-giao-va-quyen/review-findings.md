# Review findings: hop-thu-giao-va-quyen — round 3

## Trong hợp đồng

- **Phép phá E7 «the error of a closed dialog waits in the next one» chèn notifyResult vào save-sender.tsx, nơi tên ấy không còn được import: bản phá sập ReferenceError, không ra «an old error over empty fields»** — `_acceptance/hop-thu-giao-va-quyen/rang/pha-bang.mjs:1279` · high · AC: AC-7
  Commit 326af351b đổi src/modules/messaging/ui/inbox/save-sender.tsx từ notifyResult sang tell (useTell) và bỏ dòng import notifyResult. Vế «from» của phép phá được sửa theo (`return later ? tell(...)`), nhưng vế «to» vẫn ghi `if (later) notifyResult({ message: later });`.  Đã chạy lại trong bản chép tạm của HEAD, đúng tệp và đúng bộ lọc của phép phá (save-sender.test.tsx, -t "refused by a rule: told once"): - Không phá: 2 passed. - Có phá: `ReferenceError: notifyResult is not defined` tại save-sender.tsx:214. Ca đỏ ở dòng 327 với «failed without a word: expected [] to deeply equal [ Array(1) ]». Bài không tới dòng 330, nơi có câu ghim «an old error over empty fields».  Hệ quả đọc từ rang/pha.mjs (chưa chạy trọn `chay.sh E7`): red() đòi câu ghim nằm trong assertion đỏ, nên phép này rơi vào nhánh «red without «an old error over empty fields»», failed tăng 1 và `pha E7` thoát 1, tức E7 (AC-7) đỏ dù sản phẩm không sai. `pha.mjs vua` không bắt được vì chỉ xét chuỗi có khớp mã hay không. Phép phá cũng thôi chứng minh được chốt «lỗi của hộp đã đóng không hiện ở hộp sau». Ghi chú ở contract.md «hai phép cũ buộc lại đúng ý cũ» vì thế chưa đúng với phép này.  Hướng sửa: trong vế «to» dùng `tell({ message: later })` thay cho `notifyResult(...)`, rồi chạy lại riêng phép ấy.
- **E7 break "the error of a closed dialog waits in the next one" still injects notifyResult, which save-sender.tsx no longer imports: the break crashes with a ReferenceError and E7 goes red** — `_acceptance/hop-thu-giao-va-quyen/rang/pha-bang.mjs:1279` · medium · AC: AC-7
  Commit 326af351b removed the `notifyResult` import from save-sender.tsx (notices now go through `tell` from useTell). It updated the text this break searches for, but the replacement text still says `if (later) notifyResult({ message: later });`.  Reproduced: in a scratch copy of HEAD (Node 24.16) I applied this exact edit and ran save-sender.test.tsx with `-t "refused by a rule: told once"`. Both cases fail with `AssertionError: failed without a word: expected [] to deeply equal [ Array(1) ]`, and vitest reports the unhandled rejection `ReferenceError: notifyResult is not defined` at save-sender.tsx:214. The pinned message `an old error over empty fields` never appears, because the test stops at the earlier assertion.  Consequence: `red()` in pha.mjs finds no failed assertion with the pinned words and returns false, so `pha E7` exits 1. chay.sh runs `pha E7` as one part of E7 and requires every part to pass, so E7 is red with no fault in the product. The break also no longer proves what it was written for, that a stale error does not wait in the reopened dialog. The pre-check `pha vua` does not catch it, because it only checks that the search text fits.  Fix, tested in the same copy: with `tell({ message: later })` in the replacement, the test fails with the pinned message `an old error over empty fields`. I also ran the 28 other non-database, non-browser breaks that edit unlock, save-sender, in-charge, drafts, use-people or unlock-store; all of them go red with their pinned message, so this is the only one of that group affected. Database and browser breaks were not run.
- **Hình dạng 4 - Assertion không chạm thông điệp ghim: phép phá E7 «the error of a closed dialog waits in the next one» gọi notifyResult mà save-sender.tsx không còn import, nên sản phẩm ngã bằng ReferenceError thay vì vỡ đúng luật** — `_acceptance/hop-thu-giao-va-quyen/rang/pha-bang.mjs:1279` · high · AC: AC-7
  Vòng này đổi vế «from» của phép phá sang `tell(...)`, nhưng vế thay vào vẫn là `if (later) notifyResult({ message: later });`. Cùng diff ấy đã bỏ dòng `import { notifyResult }` khỏi src/modules/messaging/ui/inbox/save-sender.tsx (grep: tệp không còn chữ notifyResult nào).  Đã chạy trong bản sao tạm của HEAD: áp đúng phép phá này rồi chạy ca «refused by a rule: told once». Kết quả là «ReferenceError: notifyResult is not defined» (Unhandled Errors), và 2 ca đỏ ở save-sender.test.tsx:327 với câu «failed without a word: expected [] to deeply equal [ Array(1) ]». Phép phá ghim want = «an old error over empty fields», câu ở assertion đứng sau dòng 327, nên không bao giờ tới.  Hậu quả: (1) theo hàm red() của pha.mjs, câu ghim không có trong phần đỏ thì ghi «red without …» và `pha E7` thoát khác 0, tức eval E7 đỏ vì bài đo chứ không vì sản phẩm; tôi suy điều này từ mã pha.mjs, chưa chạy trọn `chay.sh E7`. (2) Assertion «an old error over empty fields» hiện không còn đối chứng đỏ nào chứng minh nó bắt được lỗi. `pha vua` không thấy, vì nó chỉ hỏi chuỗi cũ còn khớp hay không. Vế thay vào cần dùng `tell(...)`, là tên đang có trong tệp.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 4 - Assertion âm tính một mình: ca «found by a lookup and never wrote» xanh vì hàm SQL từ chối trước, không chạm chốt mới `last_in_seq is not null` mà nó nói là đo**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì: với người chưa từng nhắn, hộp «Mở khoá gửi» vẫn từ chối. Nhưng lớp chặn thêm để hộp không nêu một giờ không ai nhắn chưa có bài kiểm nào giữ, nên sau này lỡ mất thì có thể không ai hay.
  Căn cứ: Hậu quả hiện tại là không có, không mất hay lộ dữ liệu, chỉ thiếu một bài kiểm cho lớp chặn dự phòng và bổ sung sau được.
  file: `tests/db/giao-xac-nhan.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 - Tuyên quét lớp nhưng chỉ có điểm-case: «mọi lời báo của ba hộp» thôi hiện khi đổi người hay đổi sàn, mà hộp lưu người lạ chỉ đo hai câu trả lời thành công**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này lời báo lưu người lạ bị lỗi lại hiện cho người vừa đổi tài khoản hay đổi sàn, các bài kiểm hiện có sẽ không phát hiện.
  Căn cứ: Mức nhẹ: các câu báo lỗi lưu hiện không nêu tên ai nên không lộ dữ liệu, và bổ sung bài kiểm sau thì rẻ.
  file: `src/modules/messaging/ui/inbox/save-sender.test.tsx`
  severity: low
  Đề xuất: known-limits

- **077 viết lại tại chỗ luật «ai là chủ nhà, ai chỉ mua» thay vì dùng app.messaging_only_buys, và hai bản đã lệch nhau (r2)**
  Người dùng thấy gì: Một khách mua từng được gộp với một liên hệ cũ chỉ đứng tên một căn đã gỡ có thể được màn nói là chủ nhà, trong khi tìm và mời trên Zalo lại từ chối vì coi là khách mua.
  Căn cứ: Chỉ xảy ra ở một ca gộp hiếm, hậu quả là hai chỗ nói khác nhau và phía tìm, mời vẫn nghiêng về an toàn, nên ghi lại là đủ cho bản này.
  file: `db/migrations/077_so_tu_khai_la_cua_ai.sql`
  severity: low
  Đề xuất: known-limits

- **Saving a stranger answers {saved: true} and drops the typed name and contact type when the conversation was already saved with the same number (r2)**
  Người dùng thấy gì: Khi hai người cùng lưu một người lạ, hoặc bấm lưu lại sau khi sửa tên, màn có thể báo đã lưu tên vừa gõ trong khi Liên hệ vẫn giữ tên và loại của lần lưu đầu.
  Căn cứ: Khung thời gian hẹp và người dùng thấy, sửa được ở Liên hệ, không lộ dữ liệu; nhưng lời báo sai nên cần ghi rõ cho người ký biết.
  file: `src/modules/messaging/sender-store.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 - Assertion âm tính một mình: ca cách ly của app.messaging_claimed_is trong cach-ly.sql luôn xanh, vì cuộc mẫu không có số tự khai (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng hiện không gặp gì; một phép kiểm việc sàn này không hỏi được số của sàn khác không đo được điều nó nói, dù điều ấy còn được đo ở chỗ khác.
  Căn cứ: Không có dữ liệu nào lộ theo finding và còn lưới kiểm khác, nên ghi lại để làm chặt sau.
  file: `db/tests/cach-ly.sql`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 - Assertion âm tính một mình: các phép đếm «0 lời gọi tới Zalo» của E5, E7, E9, E13 vẫn chốt sau asked(2), mốc chờ mà chính vòng này ghi là đếm sót (r2 · tệp đã đổi)**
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

- **Cửa sửa số tự khai cho dò số trong sổ của sàn mà không có giới hạn lượt như cửa tra số của Liên hệ (r1)**
  Người dùng thấy gì: Một người được giao cuộc của người lạ có thể thử hết số này tới số khác để biết số nào đang có trong sổ của sàn, là của chủ nhà hay khách mua, mà không bị chặn lượt.
  Căn cứ: Đây là rủi ro lộ thông tin trong sổ khách cho người trong sàn, người dùng không tự gỡ được, nên đáng làm thành một việc riêng thay vì chỉ ghi nhận.
  file: `src/modules/messaging/sender-store.ts`
  severity: medium
  Đề xuất: new-contract

- **Giao cuộc tự viết lại vòng gọi lại thay vì dùng settle, nên báo «chưa giao được» khi thật ra chưa biết (r1 · tệp đã đổi)**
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
