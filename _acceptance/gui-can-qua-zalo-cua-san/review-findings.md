# Review findings — gui-can-qua-zalo-cua-san (round 2)

## Trong hợp đồng

- **Sổ màn không khai thao tác gửi căn: `sendListings` vắng ở inventory.yaml và inbox.yaml, nên bảng Vai × Màn × nút không có nút mới nào của hàng này** — `design/screens/inventory.yaml:38` · medium · AC: AC-9
  Quyết định 0030 (wiki/decisions/0030-so-man-khai-cua-vao-va-nut.md) đòi sổ màn khai trong `nut` mọi thao tác có nút trên màn. AC-9 của hồ sơ này ghi «Quan hệ, thao tác, vòng đời, nhãn, sổ màn, trang quyết định khai đủ».  Hàng này đặt nút «Gửi N căn cho ...» (thao tác mới `sendListings`) và khối «Lưu khách mới» (`createContact`, qua `httpContactsDoor`) vào ngăn trên Bảng hàng. Ở Hộp thư nó thêm lối gửi lại tin có căn qua cùng cửa `sendListings`. Nhưng: - `design/screens/inventory.yaml` không đổi trong cả nhánh. `nut` dừng ở createShareLink, findOwnerOnZalo, sendFriendInvitation; không có `sendListings` và `createContact`. - `states` của tệp ấy không có trạng thái nào của 22 dòng ST-inventory-zalo-* trong design.md (pick, save, ready, changed, over-units, sent, unsure...), trong khi các hàng 16a, ZL-4, ZL-3 và ZL-5 đều khai trạng thái của mình ở đây. - `design/screens/inbox.yaml` có sửa ở nhánh này, nhưng chỉ thêm hai thao tác còn thiếu của ZL-7 (attachUnitCard, addPhotoFromConversation), không thêm `sendListings`.  Đã chạy `python3 tools/coverage_matrix/buttons.py --json`: kết quả không có chuỗi `sendListings` ở màn nào. `--check` vẫn in «khớp bảng quyền (22 màn)», vì công cụ chỉ nhận `PermittedAction action=...`, `action: ...` và `allowedScope(...)`, còn `send-to-customers.tsx` hỏi quyền bằng `permitted("sendListings")`. Vì vậy `make check` xanh không chứng minh sổ đã đủ.  Đây là đúng dạng lỗi mà chủ kho đã giao ZL-8 sửa cho ZL-7: d-20261229T235155Z-143, «sổ màn Hộp thư thiếu hai thao tác (AC-9)». Hậu quả: bảng nút theo vai và các bài sinh từ sổ màn không biết Đầu khách và Trưởng nhóm có nút gửi dữ liệu ra ngoài sàn. Hợp đồng không ghi thiếu sót này ở phần hạn chế đã biết.
- **Một lần bị từ chối nay chặn nút «Gửi» suốt phiên, kể cả khi khách đã nhắn được trở lại** — `src/modules/messaging/ui/send/lane.tsx:443` · high · AC: AC-6
  Commit 050a8ab9a chuyển `Told` từ state của trang sang `presses.ends`, nằm trong `Drafts` của `InboxDrafts` (src/app/(app)/layout.tsx), nên kết cục sống qua mọi lần đổi màn. `saidOver` (told.ts:39) vẫn giữ một `refused` khi mở lại ngăn với đúng bộ căn. SendFoot trả về câu từ chối ở dòng 443 trước khi xét `view`/`canWrite` (từ dòng 459). Không có gì xoá `refused` khi quan hệ đổi: nó không mang `press`, nên `isKnownPress` cũng không gỡ được.  Kịch bản: K bấm «Gửi 2 căn cho M», máy chủ trả 409 với lý do của cuộc trò chuyện (ví dụ `locked`, `number-changed`, `old-account`, `never-wrote`). Nguyên nhân được gỡ ở màn khác, ví dụ mở khoá ở Hộp thư hoặc khách nhận kết bạn. K quay lại Bảng hàng, tích đúng các căn ấy, chọn M. `customer-moved` đi cùng nhánh này khi khách được giao lại cho K.  Đã dựng lại bằng một bản sao tạm của tests/gui-can-zalo-ngan.test.tsx (nhóm «the person leaves Inventory and comes back», lần đầu trả 409 `locked`, sau đó cửa nhận bình thường, `GET /relations/m` trả friend). Ngăn hiện cùng lúc «Đã là bạn với Zalo của sàn.» và ở chân «Chưa nhắn được cho khách này. Sang «Chép hoặc chia sẻ»», không có nút «Gửi 2 căn cho [Tên] M».  Hậu quả: người gửi không gửi được cho một khách đang nhắn được, câu báo sai sự thật, và không có gợi ý rằng phải sửa lời nhắn, đổi bộ căn hay tải lại trang. Trước commit này, rời trang là state mất và nút trở lại. Trái AC-4 và AC-6 («đã thấy kết cục thì lần bấm kế là tin mới dù bộ ấy y nguyên»). Các bài hiện có chỉ thử quay lại trang với «sent» và «broken», không thử `refused`.  Hướng sửa: không giữ `refused`/`customer-moved` sang lần mở ngăn sau khi đã được đọc, hoặc bỏ nó khi `canWrite(view)` đúng sau lần đọc lại quan hệ.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Mốc «30 phút giữ mã lần bấm» khai ở hai chỗ, và câu hứa «Bấm lại vẫn chỉ tính một lần» nay dựa vào cả hai**
  Người dùng thấy gì: Hôm nay người gửi không thấy gì sai. Nếu sau này chỉ một trong hai nơi được đổi mốc giữ, ngăn gửi có thể còn hứa bấm lại chỉ tính một lần khi điều đó không còn đúng.
  Căn cứ: Chưa gây hậu quả nào cho người dùng, không lộ dữ liệu, và sửa sau rất rẻ nên ghi lại để nhớ là đủ.
  file: `src/modules/messaging/ui/send/presses.ts`
  severity: low
  Đề xuất: known-limits

- **Câu «Chưa đi» cũ vẫn hiện sau khi tin đã được «Gửi lại» thành công ở Hộp thư, dễ gửi trùng cho khách**
  Người dùng thấy gì: Sau khi gửi lại thành công ở Hộp thư, quay về Bảng hàng chọn đúng các căn và khách ấy vẫn thấy câu nói tin chưa đi. Người gửi có thể tin vậy mà gửi thêm, khách nhận trùng căn.
  Căn cứ: Khách có thể nhận trùng tin nhưng không lộ dữ liệu; người gửi tự kiểm được ở Đã gửi hay Hộp thư trước khi gửi, và câu cũ mất khi tải lại trang.
  file: `src/modules/messaging/ui/send/told.ts`
  severity: medium
  Đề xuất: known-limits

- **Tin còn đang đi, rời Bảng hàng rồi quay lại: ngăn mời gửi tiếp mà không nói gì về tin trước**
  Người dùng thấy gì: Trong lúc tin còn đang đi, nếu rời Bảng hàng rồi quay lại và chọn một phần các căn ấy cho cùng khách, ngăn không nhắc gì về tin trước. Khách có thể nhận một căn hai lần.
  Căn cứ: Chỉ xảy ra trong khoảng ngắn khi tin chưa có kết quả và người gửi đổi bộ căn, không lộ dữ liệu, và người gửi xem được lần gửi trước ở Đã gửi.
  file: `src/modules/messaging/ui/send/lane.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, phần tử rỗng): dạng quan hệ «không có Zalo» của ngăn gửi không đo câu của chính nó**
  Người dùng thấy gì: Hôm nay người dùng chưa thấy gì sai. Nếu sau này câu báo số khách không có Zalo bị mất hay đổi nhầm trong ngăn gửi, việc kiểm tự động sẽ không phát hiện.
  Căn cứ: Đây là thiếu sót trong việc kiểm chứ chưa phải lỗi người dùng gặp, không lộ dữ liệu, và bổ sung sau rất rẻ.
  file: `tests/e2e/gui-can-zalo-ngan.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, chỉ có điểm-case): E4 tuyên «từng kết cục tìm và kết bạn so câu, nút với bảng câu của ZL-8a» nhưng chỉ đi vài kết cục**
  Người dùng thấy gì: Hôm nay chưa thấy người dùng gặp lỗi. Nếu ngăn gửi hiện sai câu hay sai nút ở một số tình huống tìm và kết bạn ít gặp, việc kiểm tự động có thể không phát hiện.
  Căn cứ: Đây là độ phủ của việc kiểm, chưa phải lỗi đã thấy và không lộ dữ liệu; có thể bổ sung sau mà không đổi sản phẩm.
  file: `_acceptance/gui-can-qua-zalo-cua-san/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The new rule "a unit sent in a buyer message cannot be removed" is not in the Listing ontology (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác: căn đã gửi cho khách vẫn không xoá được. Chỉ tài liệu mô tả nghiệp vụ còn ghi luật cũ, chưa nhắc trường hợp gửi qua Zalo của sàn.
  Căn cứ: Không ảnh hưởng người dùng, không lộ hay mất dữ liệu, sửa sau rẻ vì chỉ là câu chữ mô tả.
  file: `ontology/entities/Listing.yaml`
  severity: medium
  Đề xuất: known-limits

- **"Soạn lại" is gated on createShareLink, not sendListings, so a list agent gets a button that does nothing (r1 · tệp đã đổi)**
  Người dùng thấy gì: Đầu chủ đọc được một tin gửi khách chưa đi trong Hộp thư có thể thấy nút «Soạn lại»; bấm vào chỉ về Bảng hàng, không mở ngăn và không có lời giải thích.
  Căn cứ: Chỉ xảy ra khi Trưởng nhóm đã gắn tin ấy về việc bán, không gửi nhầm và không lộ dữ liệu; người dùng chỉ gặp một nút không có tác dụng.
  file: `src/modules/messaging/ui/sent/card-lines.tsx`
  severity: medium
  Đề xuất: known-limits

- **The 2,000-character message limit is defined a second time, in the sharing module (r1)**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì. Nếu sau này đổi độ dài tối đa của tin, ngăn gửi có thể vẫn chặn theo số cũ.
  Căn cứ: Chưa gây hậu quả nào, không liên quan dữ liệu, sửa sau rẻ.
  file: `src/modules/sharing/units-message.ts`
  severity: low
  Đề xuất: known-limits

- **Lời nhắn đang gõ ở thẻ «Chép hoặc chia sẻ» bị xoá mất khi tin gửi trước đó báo xong (r1 · tệp đã đổi)**
  Người dùng thấy gì: Trong lúc tin đang gửi, nếu chuyển sang «Chép hoặc chia sẻ» và sửa lời nhắn thì khi tin gửi xong, chữ vừa gõ bị thay bằng câu có sẵn mà không báo.
  Căn cứ: Mất vài dòng chữ gõ lại được, chỉ xảy ra trong khoảng chờ ngắn, không gửi sai cho khách và không lộ dữ liệu.
  file: `src/modules/messaging/ui/send/lane.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét từng cột, có phần tử rỗng): sáu cột của căn được «đổi» từ null sang null (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Vài thông tin nội bộ của căn chưa được thử thật, nên nếu đổi chúng làm tin bị dừng oan thì hiện không bài kiểm nào báo.
  Căn cứ: Nếu có lỗi thì chỉ là tin không đi và gửi lại được, khách không nhận sai và không lộ dữ liệu; bổ sung phép thử sau rẻ.
  file: `tests/db/gui-can-zalo-so-can.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp ở hai lúc, thiếu nửa ma trận): lúc đang chờ không thử 15 cột còn lại của danh mục (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi nào. Chưa thử việc sửa những thông tin danh mục mà khách không thấy trong lúc tin đang chờ gửi có làm tin bị dừng oan hay không.
  Căn cứ: Khoảng chờ chỉ chừng một phút, xấu nhất là tin không đi và gửi lại được, không lộ dữ liệu.
  file: `tests/db/gui-can-zalo-so-can.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét lớp, chỉ có điểm-case): «lọc và sắp xếp từng cột» của E7 chỉ sắp 3 trên 6 cột và lọc 1 cột (r1)**
  Người dùng thấy gì: Chưa thấy lỗi nào. Một số cột của màn «Đã gửi», như «Khách trả lời», chưa được thử lọc hay sắp xếp, nên nếu thứ tự sai thì chưa bài kiểm nào báo.
  Căn cứ: Nếu sai thì chỉ là thứ tự hiển thị, dữ liệu không mất hay lộ, người dùng xem lại bằng cột khác được, sửa và thử thêm sau rẻ.
  file: `tests/e2e-db/gui-can-zalo-da-gui.spec.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
