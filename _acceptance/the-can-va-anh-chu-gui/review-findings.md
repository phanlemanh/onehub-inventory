# Review findings: the-can-va-anh-chu-gui (round 1)

## Trong hợp đồng

- **Sổ màn `inbox` không khai hai thao tác, thực thể và trạng thái mới của hàng ZL-7; hợp đồng cũng chưa thêm `inbox` vào `screens:`** — `design/screens/inbox.yaml:11` · medium · AC: AC-9
  Diff thêm vào màn Hộp thư hai thao tác có quyền riêng: `attachUnitCard` (nút «Kèm căn») và `addPhotoFromConversation` (nút «Thêm ảnh vào căn»). `design/structure.yaml` cũng khai cả hai với `screen: inbox`. Nhưng `design/screens/inbox.yaml` không đổi dòng nào: `nut` thiếu hai thao tác ấy, `hien` không có ConversationCard hay ConversationPhoto, `states` không có trạng thái thẻ và ảnh nào, dù bảng trạng thái trong design.md có các dòng `ST-inbox-card-*` và `ST-inbox-photo*`.  Quy ước của sổ (đầu `design/screens/_shared.yaml`): `nut` là các thao tác màn có nút, `hien` là các thực thể màn hiện. Các hàng ZL-3, ZL-4, ZL-5 đều cập nhật tệp này; chính diff này cập nhật `contacts.yaml` mà bỏ `inbox.yaml`.  Bộ kiểm không bắt được: `tools/coverage_matrix/check.py` vẫn báo «ok», vì công cụ chỉ nhận ra nút qua `PermittedAction`, `action:` hoặc `allowedScope`, còn các nút mới hiện theo `myUnits`. Hệ quả: bảng vai × màn × nút sinh từ sổ thiếu hai quyền mới.  Hồ sơ của hàng cũng tự đòi việc này. `_acceptance/the-can-va-anh-chu-gui/contract.md` dòng 114 ghi: khi ZL-2 vào bản chính thì thêm `inbox` vào `screens:` và thêm dòng vào bảng Vai × Màn «trước khi viết mã». ZL-2 đã ở origin/main, mà dòng 8 vẫn là `screens: [contacts]`. Dòng 56 còn đòi «sổ màn … khai đủ». Hợp đồng của ZL-3, ZL-4, ZL-5 đều đã có `inbox` trong `screens:`.
- **A photo the add door refuses for certain (400) is reported as «Chưa rõ ảnh đã vào chưa»: the `bad-request` → `failed` mapping can never match** — `src/modules/messaging/ui/inbox/photo-doors.ts:67` · medium · AC: AC-7
  `addEnd` looks up `REFUSED[answer.rule]` and lists `"bad-request": "failed"`. The server never sends that rule. In `src/modules/messaging/inbox-http.ts:57`, `error("bad-request")` answers `{ error: "bad-request" }` with status 400 and no `why`. In `inbox-api.ts`, `ask()` sets `rule` only from `said.why`, and `WHY` has no entry for 400. The client therefore gets `{ ok: false, why: "error" }` with no `rule`, `nobodyKnows()` is true, and `addEnd` returns `unsure`.  How to reach it: `addFromConversation` (`photo-store.ts`) turns `photo-too-large` and `photo-type` into `bad-request`, and `readPhotoForm` returning null (body over the limit) does the same. All of these happen before any row or byte is written. `use-add-photos.ts` `addOne()` also sends the redrawn copies without checking their size, while the hand upload checks `drawn.full.size > PHOTO_LIMITS.maxStoredBytes` first (`photo-upload.tsx:132`). So a photo whose redrawn copy is over 4 MB (for example the JPEG fallback in a browser without a WebP encoder) goes straight to the 400.  Result: the photo is certainly not in the unit, but the screen says nobody knows whether it is. `AddsNotHeard` keeps the photo and unit pair open for the life of the page, so later failures of that photo are also shown as `unsure`. «Thử lại» is offered and gets the same 400 every time, and the real reason is never said.  The unit test hides this: `photo-doors.test.ts:124` passes a hand-made `{ why: "error", rule: "bad-request" }`, a shape `ask()` never produces from this door.  Fix: have the door send `why` with this refusal, or have the client read the 400 status or the `error` field. Also check the size of the redrawn copies before sending, as the hand upload does.
- **Pressing the button for older messages while a photo group is being added can stop the add without a word** — `src/modules/messaging/ui/inbox/conversation-pane.tsx:344` · low · AC: AC-5
  Each drawn block uses `<Fragment key={one.id}>`, and for a photo group `groupPhotos` sets `id` to the id of the group's first message. That stays the same when a later photo joins, but not when an earlier one does. Pages hold 50 entries (`PAGE` in `conversation-store.ts`), so a page can begin in the middle of a run of photos. When `older()` puts the earlier photos of that run in front, the group's id changes and React unmounts the old `PhotoGroup` and mounts a new one.  All the state of the add lives in that component (`useAddPhotos`). On unmount its cleanup sets `left.current = true`, so `run()` returns false after the photo in hand and the remaining photos are never sent. The new instance starts with `round = null`: no progress, no «Đã vào x/y ảnh», no reason, no «Thử lại». If at least one photo got in, `marks.untouched` is false, so the button for the whole group is gone too and the rest must be added one by one from the large view. An open large photo closes for the same reason.  The person has not left the conversation, so this is not the case the design accepts (going to another screen during an add).  Fix: give the group a key that survives photos being put in front of it, or keep the round of adding outside the component, as `AddsNotHeard` already is.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Giới hạn 20 MB của ảnh chủ nhà gửi được chép ở hai nơi phải khớp nhau, không dùng chung hằng số**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này chỉ đổi giới hạn cỡ ảnh ở một nơi, ảnh quá lớn có thể hiện bị cụt mà không báo là quá lớn.
  Căn cứ: Chưa ảnh hưởng ai và không lộ dữ liệu, chỉ là rủi ro khi có người đổi giới hạn sau này, nên ghi lại để nhớ là đủ.
  file: `src/modules/messaging/ui/inbox/inbox-api.ts`
  severity: low
  Đề xuất: known-limits

- **Trang wiki của ListingPhoto thiếu luật `senderErased` và việc ảnh mất theo căn (migration 081)**
  Người dùng thấy gì: Người dùng sản phẩm không thấy khác gì. Người đọc tài liệu nội bộ có thể hiểu nhầm rằng ảnh chủ nhà đã ở lại sau khi xoá dữ liệu sẽ ở lại mãi, trong khi nó mất khi căn bị xoá.
  Căn cứ: Chỉ là tài liệu nội bộ thiếu một luật về dữ liệu cá nhân, không làm mất hay lộ gì, và bổ sung sau rất rẻ.
  file: `wiki/entities/listing-photo.md`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, có phần tử không thật sự được thử): hai cột withdrawn_reason và fee_inclusion được «đổi» từ null sang null**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này chữ trên thẻ căn dùng thêm một trong hai thông tin này, bài kiểm có thể không phát hiện việc thẻ đã cũ vẫn được gửi đi.
  Căn cứ: Chỉ là chỗ kiểm chưa thật sự thử hai thông tin, chưa thấy sai cho người dùng và sửa sau rẻ.
  file: `tests/db/the-can-anh-tin.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận khai có ca nhưng ca không tồn tại): cột removed_at được miễn với lý do «asked in the case below», không ca nào hỏi dấu của căn đã gỡ**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này ai đó sửa làm mất việc chặn căn đã gỡ khi gửi thẻ, bài kiểm này sẽ không báo.
  Căn cứ: Là thiếu sót của bài kiểm, không phải lỗi đang xảy ra, không lộ dữ liệu và bổ sung sau rẻ.
  file: `tests/db/the-can-anh-tin.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): «0 nút đưa sang Gửi được» đếm bằng role button, trong khi điều khiển chuyển ngăn của sản phẩm là menuitem**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này Hộp thư vô tình có lựa chọn đưa ảnh sang «Gửi được», bài kiểm có thể không phát hiện.
  Căn cứ: Chỉ là phép kiểm chưa đủ chặt, chưa thấy ảnh nào lộ ra cho khách, sửa sau rẻ.
  file: `tests/e2e-db/the-can-anh-khach.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
