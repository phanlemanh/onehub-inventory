---
type: decision
title: Thẻ căn trong tin là chữ và được so lại hai lần; ảnh chủ nhà gửi chỉ được giữ địa chỉ tới khi có người bấm thêm
links:
  [
    wiki/decisions/0093-zalo-cua-san.md,
    wiki/decisions/0101-hop-thu-zalo.md,
    wiki/entities/conversation-card.md,
    wiki/entities/conversation-photo.md,
    wiki/entities/listing-photo.md,
    ontology/entities/ConversationCard.yaml,
    ontology/entities/ConversationPhoto.yaml,
  ]
sources:
  [
    "_acceptance/the-can-va-anh-chu-gui/design.md",
    "_acceptance/the-can-va-anh-chu-gui/contract.md",
    "_acceptance/the-can-va-anh-chu-gui/decisions.jsonl",
    "user, 2026-12-24 (duyệt phạm vi hàng ZL-7)",
    "user, 2026-12-25 («Duyệt cả ba»; «Xoá luôn»; «Cho tải ảnh»; câu hỏi hẹp về căn duyệt cùng phạm vi hàng ZL-8, giám sát chuyển lời)",
  ]
---

# 0106 Thẻ căn trong tin là chữ và được so lại hai lần; ảnh chủ nhà gửi chỉ được giữ địa chỉ tới khi có người bấm thêm

## Status

Accepted, 2026-12-25. Chủ kho duyệt phạm vi hàng ZL-7 (`the-can-va-anh-chu-gui`) ngày 24/12 và kế hoạch ngày 25/12, rồi cho phép riêng
các điều ở mục «Điều chủ kho cho phép riêng».

## Context

Đầu chủ nhắn chủ nhà từ Hộp thư (quyết định 0101) và cần hai việc: gửi kèm thông tin một căn để chủ nhà xác nhận, và lấy ảnh chủ nhà gửi
vào ảnh của căn. Việc đầu chở dữ liệu của căn ra ngoài sàn. Việc sau đưa dữ liệu của chủ nhà vào kho ảnh của sàn.

## Decision

- **Thẻ căn là chữ nối vào tin, không phải ảnh.** Chữ dựng từ đúng luật che của «Gửi cho khách», nên không có danh sách thứ hai nói thứ
  gì được ra ngoài. Vì vậy `messaging` phụ thuộc `sharing`.
- **Căn khác thứ vừa xem thì tin không đi.** Lúc bấm, sàn so căn với dấu của thẻ. Lúc dịch vụ Zalo nhận việc, sàn so lần nữa. Dấu là hai
  mã băm: một của chính dòng căn, một của danh mục và căn chờ. Lần sau chỉ so mã thứ nhất, nên không vai nào phải đọc thêm danh mục.
  Cái giá: đổi mã căn hay tên dự án trong khoảng một phút sau khi bấm thì tin vẫn đi.
- **Mã của một lần bấm chưa rõ kết quả sống lâu hơn trang.** Thẻ trình duyệt giữ mã và dấu băm của tin, tối đa 30 phút, cho mọi thứ
  gửi từ Hộp thư; chữ đang viết vẫn không ghi xuống máy. Nhờ vậy gửi lại sau khi tải lại trang vẫn là một tin. Mã bỏ khi biết kết quả.
  Tin đã hiện trong cuộc thì máy chủ nói mã lần bấm của nó, chỉ với người đã bấm; khi ấy tin chữ giữ mã tới khi ô rỗng, tin có thẻ giữ
  tới khi thẻ bị bỏ hay đổi căn. Bảng đầy đủ: mục «Giữ hay bỏ lần bấm» của `_acceptance/the-can-va-anh-chu-gui/design.md`. Cái giá:
  đóng thẻ trình duyệt thì quên.
- **Căn của thẻ nằm ở bảng riêng `conversation_cards`,** không ở dòng tin. Vai của dịch vụ Zalo không có quyền gì ở bảng ấy.
- **Ảnh chủ nhà gửi chỉ được giữ địa chỉ và lời kèm.** Không bản chép nào được làm trước khi có người bấm thêm vào căn. Địa chỉ chỉ máy
  chủ đọc. Cái giá: Zalo bỏ ảnh trước khi có người bấm thì ảnh mất, và màn nói nhờ chủ nhà gửi lại.
- **Ảnh của căn không biết Hộp thư tồn tại.** Nó chỉ mang một khoá ngẫu nhiên, và mỗi căn giữ một ảnh còn dùng cho một khoá. Dấu
  `ConversationPhoto` nói ảnh nào từ tin nào.
- **Tải ảnh từ Zalo và ghi ảnh vào căn là hai giao dịch.** Một lần tải chậm không giữ khoá nào của cơ sở dữ liệu.
- **Ảnh mất đúng lúc cuộc trò chuyện của người xin xoá bị xoá,** trong cùng giao dịch, theo khoá của từng dòng tin. Không có danh sách
  thứ hai phải giữ cho khớp, và cuộc vừa được chuyển vào người ấy cũng không sót.

### Điều chủ kho cho phép riêng

- **Ba hàm chạy bằng quyền cao hơn người bấm:** `app.photos_by_source` nói một ảnh đã vào căn hay chưa mà không nói căn của người khác, và chỉ nói căn nào
  với người giữ căn còn vai Đầu chủ lúc hỏi (081 thay thân của 080; tin đã kèm căn nào cũng theo luật này);
  `app.erase_photos_by_source` xoá ảnh theo khoá, kể cả ở căn người khác giữ; `app.contact_photos_erased` gọi hàm ấy khi cuộc bị xoá.
- **Câu hỏi hẹp thứ ba của dịch vụ Zalo:** «các căn trong tin này còn như lúc người ta bấm không», chỉ trả có hay không và một lý do trong
  danh sách đóng. Dịch vụ không đọc được bảng căn, giá, chủ nhà hay danh mục. Hàm ấy đọc thêm mười cột của căn và năm cột của
  `conversation_cards`, không đọc chữ của thẻ (chủ kho đồng ý 26/12).
- **Người đã gỡ khỏi Liên hệ:** `app.photo_keys_of_removed_contact` cho người được xoá dữ liệu của cả sàn biết ảnh nào do người ấy gửi,
  để hộp xoá nêu ảnh nào ở lại. Chỉ trả mã ảnh, không mở lại chữ, tên hay số của cuộc (chủ kho đồng ý 26/12).
- **Để xoá ảnh theo cuộc,** vai danh tính đọc sàn và mã ảnh của tin, và đọc, ghi dấu «người gửi đã xin xoá» trên ảnh. Quyền sửa mã ảnh
  của tin chỉ để giữ dòng ấy không đổi trong lúc xoá (chủ kho đồng ý 26/12). Thêm hàm, cột hay quyền nào nữa thì phải hỏi chủ kho.
- **Máy chủ được tải ảnh từ hai miền kho ảnh của Zalo:** một tệp duy nhất trong mã, chỉ tải về, không dùng phiên đăng nhập Zalo của sàn.
- **Ảnh ở căn đã xoá thì xoá hẳn,** gồm ảnh «Gửi được»: «Xoá luôn».

## Consequences

- Chủ nhà xin xoá dữ liệu: ảnh Nội bộ của họ mất ngay ở mọi căn. Ảnh đã sang «Gửi được» ở căn còn dùng thì ở lại, và mang một dấu có hay
  không, để mất hẳn nếu căn ấy về sau bị xoá.
- Byte của ảnh đã xoá hẳn nằm trong kho tới lần dọn kế: khi Trưởng nhóm ghi ảnh hay xoá dữ liệu một liên hệ, hoặc khi có người chạy lệnh dọn.
- Một đường xoá liên hệ mà không xoá cuộc trò chuyện sẽ để ảnh lại. `tests/db/the-can-anh-anh.db.test.ts` canh chỗ này.
- Hàng sau muốn gửi nhiều căn trong một tin thì thêm dòng vào `conversation_cards`, và dùng lại đúng hàm so dấu ở đây.
