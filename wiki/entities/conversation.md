---
type: entity
title: Conversation (Cuộc trò chuyện)
links:
  [
    ontology/entities/Conversation.yaml,
    ontology/entities/ConversationEntry.yaml,
    ontology/entities/MessagingTask.yaml,
    wiki/decisions/0101-hop-thu-zalo.md,
    wiki/decisions/0103-giao-va-quyen-hop-thu.md,
    wiki/decisions/0104-nhan-tu-hom-nay.md,
    wiki/decisions/0105-hop-thu-cho-khach-mua.md,
    wiki/entities/conversation-side.md,
    wiki/entities/contact-number.md,
    wiki/entities/number-lookup.md,
    wiki/entities/conversation-viewer.md,
    wiki/entities/messaging-channel.md,
  ]
sources:
  [
    "_acceptance/hop-thu-doc-va-tra-loi/contract.md",
    "_acceptance/hop-thu-doc-va-tra-loi/design.md",
    "_acceptance/hop-thu-doc-va-tra-loi/giao-thuc-dich-vu.md",
    "_acceptance/hop-thu-giao-va-quyen/contract.md",
    "_acceptance/nhan-chu-nha-tu-hom-nay/contract.md",
    "_acceptance/ket-ban-va-nhan-tin-khach/contract.md",
  ]
summary: tin chủ nhà nhắn tới Zalo của sàn, câu trả lời người của sàn bấm gửi, ghi chú nội bộ, và việc nhờ dịch vụ Zalo làm
---

# Conversation (Cuộc trò chuyện)

## Definition

Mọi tin một người trên Zalo và số Zalo của sàn nhắn cho nhau từ ngày nối. Ba khái niệm đi cùng nhau:

- **Cuộc trò chuyện** (`Conversation`): một người, trên một tài khoản Zalo của sàn. Gắn với một liên hệ khi đã nhận ra người ấy.
- **Tin trò chuyện** (`ConversationEntry`): tin tới, tin đi, hay ghi chú nội bộ.
- **Việc nhắn tin** (`MessagingTask`): gửi một tin, tra một số, đọc hồ sơ một người, mời một người kết bạn. Không hiện trên màn.

Cuộc trò chuyện là của sàn, không của người nào. Riêng của ta; RESO không có khái niệm này. Khác `MessagingChannel`, là kết nối
và không giữ tin.

## Rules

- Đầu chủ thấy cuộc của chủ nhà khi đang giữ ít nhất một căn của người ấy, hay khi được giao cuộc. Bàn giao căn thì cuộc đi theo,
  cả lịch sử và ghi chú. Trưởng nhóm và Quản trị sàn thấy mọi cuộc của sàn.
- Đầu khách thấy cuộc của khách mua mình phụ trách, chỉ phần khách mua, và chỉ khi người ấy không đang đứng tên căn nào
  (hàng ZL-8a). Đổi người phụ trách thì phần ấy đi theo.
- Mỗi dòng thuộc một phía, và mỗi phía có trạng thái «Đã xong» và «Chờ trả lời» riêng ([Phía trò chuyện](conversation-side.md)).
- Giao cuộc cho một người thì người giữ căn vẫn còn cuộc. Người được giao bị khoá, bị gỡ hay hết vai thì không còn; được mời lại
  cũng không tự có lại. Một hàm trả lời ai phụ trách: `app.messaging_in_charge`.
- Mỗi tin đi là một lần bấm của một người, tới một người (SP-3). Bấm một lần mà gọi hai lần vẫn là một tin.
- Tin gửi từ Hôm nay nhớ căn nó hỏi. Chỉ người đang giữ căn ấy gửi được, chỉ tới chủ của căn, và chỉ người đang giữ căn mới gửi
  lại được. Căn đã xoá khỏi kho thì không ai gửi lại, và Hộp thư không nói mã căn. Hoàn tác một lần nhập thì căn đã hỏi được giữ
  lại (hàng ZL-5).
- Người chưa từng nhắn tới sàn chỉ nhận được tin đầu tiên khi lần tìm gần nhất nói họ là bạn của Zalo của sàn. Với
  chủ nhà thì chỉ từ người đang giữ một căn của họ, với vai khác Đầu khách (hàng ZL-5). Với khách mua không đứng tên căn nào thì
  từ Đầu khách phụ trách hoặc Trưởng nhóm (hàng ZL-8a). Hỏi lúc bấm và hỏi lại lúc tin rời đi.
- Ghi chú không có đường ra ngoài: việc gửi trỏ tới ghi chú thì cơ sở dữ liệu từ chối.
- «Đã chuyển» là Zalo đã nhận. «Chưa đi» là chắc chắn chưa đi. Còn lại là «Chưa rõ». Không tin nào tự gửi lại.
- «Chờ trả lời» là cuộc đang mở mà lời cuối đã tới nơi là của chủ nhà. Tin mới tự mở lại cuộc đã xong.
- Người chưa nhận ra: Trưởng nhóm, Quản trị sàn và người được giao đọc được; quá 30 ngày thì không ai đọc được và bị xoá, trừ khi
  đã lưu thành liên hệ. Số họ tự khai không chứng minh họ là ai.
- Gộp liên hệ thì cuộc theo liên hệ được giữ. Xoá dữ liệu cá nhân thì cuộc, tin, ghi chú và việc đang chờ mất cùng lúc.
- Cuộc nhớ các liên hệ nó đã rời đi, chỉ bằng mã. Xoá dữ liệu của một liên hệ trong số ấy thì Trưởng nhóm được nhắc xoá cả liên hệ đang
  giữ cuộc; không gì tự xoá (hàng ZL-4).
- Số điện thoại của một lần tra không ai đọc được sau 15 phút.
- Tin nhắn chủ nhà mang được một thẻ căn (`wiki/entities/conversation-card.md`). Ảnh chủ nhà gửi chỉ được giữ địa chỉ, máy chủ đọc;
  thêm vào căn thì có dấu (`wiki/entities/conversation-photo.md`). Người xin xoá dữ liệu thì ảnh của họ mất cùng cuộc.
- Tên và ảnh Zalo của người được tìm chỉ có khi lần tra ấy xin (Hộp thư thì không xin), chỉ người bấm đọc được, trong 2 phút,
  rồi xoá. Lời chào của một lời mời kết bạn cũng vậy.

## Where in the code

- Ba bảng và các hàm: `db/migrations/072_hop_thu_zalo.sql`. Ai phụ trách, luật theo dòng, nguồn của từng số:
  `db/migrations/074_giao_va_quyen_hop_thu.sql`.
- Tin hỏi về một căn: `db/migrations/078_tin_hoi_ve_can.sql`; tin đầu tiên: `db/migrations/079_nhan_chu_nha_dau_tien.sql`; đọc và gửi
  từ Hôm nay: `src/modules/messaging/ask-store.ts`.
- Giao thức với dịch vụ: `src/modules/messaging/service-protocol.ts`; phía dịch vụ: `services/zalo/src/task-table.ts`,
  `services/zalo/src/message-queue.ts`.
- Đọc, gửi, ghi chú, «Xong», tìm trên Zalo: `src/modules/messaging/conversation-store.ts`; đặt một việc cho hàng khác dùng:
  `src/modules/messaging/tasks.ts`. Cửa: `src/app/api/v1/messaging/`.
- Màn Hộp thư: `src/app/(app)/inbox/`, `src/modules/messaging/ui/inbox/`. Cảnh đi trọn đường với Zalo giả:
  `tests/e2e-db/hop-thu-canh.ts`.
- Chạy và xem dịch vụ: `docs/van-hanh/zalo.md`.

## History

- 2026-12-24: khai ở hàng ZL-2 (`hop-thu-doc-va-tra-loi`), quyết định 0101.
- 2026-12-24: hàng ZL-3 (`hop-thu-giao-va-quyen`), quyết định 0103: giao cuộc, và quyền của Trưởng nhóm, Quản trị sàn.
- 2026-12-25: hàng ZL-4 thêm mã các liên hệ đã rời đi (`db/migrations/073_quan_he_zalo.sql`), quyết định 0102.
- 2026-12-25: hàng ZL-7 thêm thẻ căn và ảnh chủ nhà gửi (`db/migrations/081_hop_thu_the_can_va_anh_chu_gui.sql`), quyết định 0106.
- 2026-12-28: hàng ZL-5 (`nhan-chu-nha-tu-hom-nay`), quyết định 0104: tin hỏi về một căn, và tin đầu tiên cho một người đã là bạn.
- 2026-12-30: hàng ZL-8a (`ket-ban-va-nhan-tin-khach`), quyết định 0105: Đầu khách có Hộp thư với khách mình phụ trách, và mỗi dòng
  thuộc một phía.
