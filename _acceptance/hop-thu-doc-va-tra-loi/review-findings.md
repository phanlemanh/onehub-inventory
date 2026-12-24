# Review findings: hop-thu-doc-va-tra-loi (round 1)

## Trong hợp đồng

- **MessagingTask trong ontology lệch với bảng messaging_tasks cùng thay đổi: channelId/account ghi bắt buộc nhưng được để trống, thiếu loại ask-friend và các cột dữ liệu cá nhân** — `ontology/entities/MessagingTask.yaml:11` · low · AC: AC-10
  AGENTS.md coi ontology là nguồn sự thật và đòi khai ở ontology trong cùng thay đổi. Ở đây hai bên nói khác nhau.  (1) MessagingTask.yaml khai `channelId` và `account` là `required: true`, nên kiểu sinh ra ở src/generated/ontology.ts (dòng 677-683) là `channelId: string; account: string`. Migration 072 lại cố ý cho hai cột này null: ràng buộc `messaging_tasks_state` chỉ đòi chúng khi `state <> 'not-done'`, kèm chú thích «Sàn chưa từng nối Zalo thì việc hết ngay từ lúc đặt». Đường này chạy tới được: gọi POST /api/v1/messaging/find ở sàn chưa có dòng kênh thì `app.messaging_place_task` ghi một dòng với channel_id và account null.  (2) `kind` trong ontology chỉ có send-text, find-user, read-profile. CHECK của bảng và `TaskKind` ở service-protocol.ts có thêm `ask-friend`.  (3) Các cột `found_name`, `found_avatar` (tên và ảnh Zalo của người được tìm) và `greeting` không được khai, nên không có cờ `pii`. PII_FIELDS.MessagingTask sinh ra chỉ có phone và zaloUser, vì vậy `redactPII` không che ba trường kia. wiki/entities/conversation.md còn ghi «Không giữ tên hay ảnh Zalo của chủ nhà», trong khi `messaging_take_result` ghi hai cột ấy khi `card` là true và `messaging_tidy` chỉ xoá sau 2 phút.  Hướng sửa: bỏ `required` ở channelId và account, khai đủ loại việc và các trường cá nhân kèm `pii: true`, rồi chạy `make gen`.
- **Hình dạng 4 (assertion âm-tính-một-mình): «the note went to a customer» đo trên một link không bao giờ được tạo** — `tests/e2e-db/hop-thu-canh.ts:1040` · high · AC: AC-7
  Cảnh «ghi chú không ra ngoài» (E7), dòng 1039-1045: POST /api/v1/share-links rồi GET /api/v1/share-links, sau đó chỉ `expect(await answer.text(), "the note went to a customer").not.toContain(marker)`. Không có assert nào về status 201 hay về việc câu trả lời có chứa căn đó. Với dữ liệu của chính cảnh này, link chắc chắn bị từ chối: `unit()` ở tests/e2e-db/hop-thu-san.ts:71 chỉ ghi standard_status, list_price, người giữ và last_confirmed_at, không ghi legal_status và occupant_type (hai cột ở migration 013 không có default). READY_CONDITIONS ở src/modules/listings/ready.ts:10 đòi cả hai, nên create-share-link.ts:89 trả `listing_not_ready` (422). GET sau đó trả danh sách rỗng. Hai assert âm vì vậy luôn xanh trên một thân lỗi và một danh sách rỗng, kể cả khi ghi chú thật sự lọt sang dữ liệu cho khách. E7 trong evals.yaml còn hứa «0 lần thấy ở ... trang khách của căn ấy», nhưng trang /s/<code> không hề được mở. pha.pw.ts cũng không có ca phá nào cho thông điệp này. Đối chứng có sẵn trong kho: tests/e2e-db/gui-link.spec.ts:107 ghim status 201 cho cùng cửa.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Đường dẫn Hộp thư có ?conversation= không phải uuid làm khung đọc chờ mãi, không ra trạng thái «Không có cuộc trò chuyện này»**
  Người dùng thấy gì: Mở một đường dẫn Hộp thư bị cắt hay gõ sai phần cuối thì khung trò chuyện cứ chờ mãi và báo chưa lấy được tin mới, thay vì nói không có cuộc trò chuyện này.
  Căn cứ: Chỉ gặp khi đường dẫn đã hỏng, không mất hay lộ dữ liệu, người dùng tự thoát bằng cách bấm vào cuộc khác trong danh sách.
  file: `src/modules/messaging/ui/inbox/inbox-screen.tsx`
  severity: low
  Đề xuất: known-limits

- **A failing inbox list is hidden by the conversation that still answers: the error is wiped within 3 seconds**
  Người dùng thấy gì: Khi danh sách cuộc không tải được mà cuộc đang mở vẫn tải, cảnh báo chỉ nháy vài giây rồi tắt, nên người dùng có thể nhìn danh sách cũ mà tưởng là mới. Mở thẳng một cuộc trong lúc đó thì có thể chỉ thấy khung chờ.
  Căn cứ: Chỉ xảy ra khi máy chủ lỗi một phần và hết khi tải lại được, không mất hay lộ dữ liệu, nhưng người dùng có thể trả lời chậm vì không biết có tin mới.
  file: `src/modules/messaging/ui/inbox/use-inbox.ts`
  severity: medium
  Đề xuất: known-limits

- **After the owner's phone list shrinks, the lookup keeps an out-of-range number index and wrongly says the unit is no longer yours**
  Người dùng thấy gì: Nếu một số của chủ nhà bị xoá giữa hai lần bấm tìm, màn báo sai là bạn không còn giữ căn của chủ nhà này, và bấm lại vẫn vậy.
  Căn cứ: Tình huống hiếm, không mất hay lộ dữ liệu, mở lại màn là tìm được, nhưng câu báo sai có thể làm người dùng tưởng đã mất quyền.
  file: `src/modules/messaging/ui/inbox/lookup.tsx`
  severity: low
  Đề xuất: known-limits

- **A lookup stopped for a known reason is reported as "Zalo không trả lời"**
  Người dùng thấy gì: Khi lần tìm bị dừng vì sàn đã đổi số Zalo hoặc bạn không còn được phép, màn lại nói Zalo không trả lời. Người dùng có thể thử lại vô ích vì không biết lý do thật.
  Căn cứ: Chỉ gặp khi đổi số hay đổi quyền đúng lúc đang tìm, không gửi nhầm và không lộ dữ liệu, sai ở câu giải thích.
  file: `src/modules/messaging/ui/inbox/use-inbox.ts`
  severity: low
  Đề xuất: known-limits

- **A link with a malformed ?conversation= id leaves an endless skeleton instead of "Không có cuộc trò chuyện này"**
  Người dùng thấy gì: Dán một đường dẫn Hộp thư bị cắt mất đoạn cuối thì màn cứ chờ mãi, không nói đường dẫn đã cũ.
  Căn cứ: Chỉ gặp với đường dẫn hỏng, không mất hay lộ dữ liệu, người dùng bấm vào cuộc khác là thoát.
  file: `src/modules/messaging/inbox-http.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): «mỗi lý do chưa đi và mỗi kết cục của lần tìm có trong mã đều có một câu trong bảng»**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì khác. Về sau nếu thêm một lý do mới, câu chữ của nó có thể lên màn mà chưa được đối chiếu với bảng đã duyệt.
  Căn cứ: Không ảnh hưởng người dùng hiện tại, không đụng dữ liệu, rủi ro chỉ là câu chữ chưa duyệt lọt qua sau này.
  file: `src/modules/messaging/ui/inbox/copy.test.ts`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
