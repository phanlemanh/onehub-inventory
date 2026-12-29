---
type: entity
title: ConversationSide (Phía trò chuyện)
links:
  [
    ontology/entities/ConversationSide.yaml,
    wiki/entities/conversation.md,
    db/migrations/082_phia_cua_dong.sql,
  ]
sources:
  [
    "_acceptance/ket-ban-va-nhan-tin-khach/contract.md",
    "_acceptance/ket-ban-va-nhan-tin-khach/design.md",
  ]
summary: các dòng của một cuộc trò chuyện thuộc phía chủ nhà, phía khách mua, hay chưa rõ phía; quyết định ai đọc dòng nào
---

# ConversationSide (Phía trò chuyện)

## Definition

Một người có thể vừa bán một căn vừa tìm mua căn khác, mà chỉ có một cuộc trò chuyện với Zalo của sàn. Phía trò chuyện là các
dòng thuộc một phía: chủ nhà, khách mua, chưa rõ phía, hay chưa có phía. Riêng của ta; RESO không có khái niệm
này. Khác «Bên bán», «Bên mua» là bên trong hợp đồng, và khác Đầu chủ, Đầu khách là người của sàn.

## Rules

- Mỗi dòng mang phía từ lúc được ghi, theo người ấy lúc đó là ai. Về sau căn bán hay đổi người giữ thì phía không đổi.
- Người đang đứng tên một căn và cũng là khách mua: tin tới thì chưa rõ phía; tin đi và ghi chú theo vai của người viết;
  Trưởng nhóm hay người hai vai viết thì chưa rõ phía.
- Người giữ căn đọc phần chủ nhà, Đầu khách phụ trách đọc phần khách mua, Trưởng nhóm và Quản trị sàn đọc hết.
- Dòng giao cuộc và dòng gọi xác nhận luôn là phần chủ nhà, dù người ấy là ai: Đầu khách không đọc được cuộc đã giao cho ai.
- Mỗi phía có trạng thái «Đã xong» riêng. Tin tới, hay một tin được gắn sang mà mới hơn tin cuối đã chuyển, thì mở lại phía ấy.
- Dòng chưa rõ phía: Trưởng nhóm, Quản trị sàn và chính người viết đọc được, tới khi Trưởng nhóm gắn phía. Gắn nhầm thì gắn
  lại được.

## Where in the code

- Luật phía và ai đọc phía nào: `src/modules/messaging/entry-side.ts`.
- Cùng luật ấy trong cơ sở dữ liệu, ghi lúc thêm dòng, và bảng riêng cho dòng có từ trước:
  `db/migrations/082_phia_cua_dong.sql`. Bài đo so hai bên: `tests/db/khach-phia.db.test.ts`.
- Trạng thái và tin cuối của mỗi phía: bảng `conversation_sides`, đếm lại từ các dòng của phía mỗi khi có dòng đổi.

## History

- 2026-12-25: khai ở hàng ZL-8a (`ket-ban-va-nhan-tin-khach`). Chủ kho duyệt kế hoạch cùng ngày, và cho người viết đọc lại
  dòng của mình khi còn chưa rõ phía.
