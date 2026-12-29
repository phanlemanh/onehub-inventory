---
type: decision
title: Mỗi dòng tin có phía của nó, và Đầu khách chỉ đọc phía khách mua của người mình phụ trách
links:
  [
    wiki/decisions/0101-hop-thu-zalo.md,
    wiki/decisions/0102-quan-he-zalo.md,
    wiki/decisions/0103-giao-va-quyen-hop-thu.md,
    wiki/entities/conversation.md,
    ontology/entities/Conversation.yaml,
  ]
sources:
  [
    "_acceptance/ket-ban-va-nhan-tin-khach/design.md",
    "_acceptance/ket-ban-va-nhan-tin-khach/contract.md",
    "_acceptance/ket-ban-va-nhan-tin-khach/decisions.jsonl (Hỏi-1 tới Hỏi-7; d-…-36, -46, -50, -51, -52 tới -56)",
    "docs/superpowers/plans/2026-12-24-ket-ban-va-nhan-tin-khach.md",
    "user, 2026-12-24 (duyệt phạm vi, gồm Hỏi-5)",
    "user, 2026-12-25 06:11 (duyệt kế hoạch, hai câu theo khuyến nghị)",
    "user, 2026-12-25 15:38 («A cả bảy»: câu 2, 4, 5 và 6 là của hàng này)",
    "user, 2026-12-25 20:47:15 («Cho cả ba»: mười ba hàm và một cột)",
    "user, 2026-12-26 07:29 («Theo khuyến nghị cả bốn»: «Vào thẳng» và «Xếp thẳng»)",
  ]
---

# 0105 Mỗi dòng tin có phía của nó, và Đầu khách chỉ đọc phía khách mua của người mình phụ trách

## Status

Accepted, 2026-12-25. Chủ kho duyệt phạm vi ngày 24/12, kế hoạch và bốn câu hỏi thêm ngày 25/12/2026.

## Context

Tới quyết định [0103](0103-giao-va-quyen-hop-thu.md), hộp thư chỉ dành cho chủ nhà: Đầu khách không thấy cuộc nào, và khách mua nhắn tới thì
chỉ Trưởng nhóm đọc. Cùng một người có khi vừa bán vừa mua qua sàn, trên cùng một Zalo, trong cùng một cuộc. Cho Đầu khách mở cả cuộc thì
Đầu khách đọc được giá chủ nhà nói với Đầu chủ; chia thành hai cuộc thì sai với những gì xảy ra trên Zalo.

## Decision

- **Phía là của dòng tin, không phải của cuộc.** Mỗi dòng thuộc phía chủ nhà, phía khách mua, hay «chưa rõ phía». Mỗi phía có dấu
  «Xong» và giờ cuối riêng (`conversation_sides`). Đầu chủ đọc phía chủ nhà; Đầu khách đọc phía khách mua; Trưởng nhóm và Quản trị sàn đọc hết.
- **Máy chỉ xếp phía khi chắc.** Người đang đứng tên căn mà cũng là khách mua nhắn tới thì dòng ấy «chưa rõ phía». Chỉ người viết và người đọc cả
  sàn thấy nó. Đầu chủ được báo có tin mới; Đầu khách không được báo, vì lời báo ấy nói ra rằng khách của họ là chủ nhà. Trưởng nhóm gắn phía
  và đổi lại được; dòng do máy xếp thì không ai đổi.
- **Quyền của Đầu khách suy từ người phụ trách ở Liên hệ,** không lưu riêng. `app.messaging_stands` là chỗ duy nhất nói ai đứng ở một cuộc và vì
  sao: giữ căn, được giao tay, hay phụ trách khách. `app.messaging_in_charge` của 0103 nay hỏi nó.
- **Khách đang đứng tên một căn thì Đầu khách không đọc, không tìm, không mời được.** Câu trả lời giống hệt câu cho khách của người khác. Cửa trả
  404 như với mã không tồn tại, cả thân lẫn mã.
- **Giao tay tạm ngưng chừng nào người ấy mang loại khách mua,** và có hiệu lực lại khi thôi. Không ai phải bỏ lần giao.
- **Khách nhắn tới thì vào thẳng Đầu khách phụ trách khi Zalo cho biết số của họ và số ấy là của đúng một khách mua trong sàn.** Chủ kho chọn
  «Vào thẳng» ngày 26/12/2026. Zalo không cho biết số thì cần một lượt tìm ra đúng người; số người lạ tự khai không đủ, như 0103.
- **Tin hỏi về một căn là phía chủ nhà,** kể cả khi người nhận cũng là khách mua và người viết là Trưởng nhóm hay người nhiều vai. Chủ kho
  chọn «Xếp thẳng» ngày 26/12/2026.
- **Tin tới luôn được lưu.** Xếp phía mà lỗi thì dòng ấy «chưa rõ phía» và Trưởng nhóm gắn; trước đó lỗi ở đây làm mất tin.
- **Đổi người phụ trách, gộp, đổi loại hay ghi làm chủ nhà thì việc đang chờ dừng.** Tin dừng của người vẫn còn phụ trách khách chỉ ghi «Chưa đi.» và
  «Gửi lại», không kèm lý do.
- **Khách đã gỡ khỏi Liên hệ thì không ai trong sàn đọc cuộc cũ.** Tin vẫn được lưu.
- **Đầu khách thấy tên người mời chỉ khi chính mình mời.** Người khác mời thì chỉ thấy ngày: tên một Đầu chủ ở đó nói ra người ấy là chủ nhà.
- **Phía khách dùng nhiều nhất 40 lượt tìm và 8 lời mời mỗi ngày** trong phần chung của sàn. Đầu chủ gõ tay số của một khách mua thì được trả lời
  như số lạ, kể cả khi phần 40 đã hết. Đầu khách chỉ tìm được khách mình phụ trách, không gõ số tự do.
- **SP-1 được mở thêm một lần, chữ của luật không đổi.** Vai `quy_hang_messaging` ghi tin của khách mua và gọi thêm bốn hàm có hay không:
  `messaging_may_reach`, `messaging_buyer_full`, `messaging_buyer_has_room`, `messaging_told_why`. Ba hàm trong đó cho dịch vụ biết ai là khách mua. Vai
  `quy_hang_identity` đọc thêm cột để xếp phía, đếm lượt và dừng việc; không cột nào là chữ của tin, tên, số điện thoại hay mã Zalo. Bảng quyền
  đầy đủ nằm ở hồ sơ của hàng. Mười ba hàm đặc quyền và cột `transaction_side` chưa có tên trong bảng ấy được chủ kho cho lúc
  20:47:15 ngày 25/12/2026, nguyên văn «Cho cả ba»; mỗi tên một dòng ở sổ của hàng (…-60 tới …-73).
- **082 và 083 ra môi trường cùng nhau.** Hai chỗ hở của 082 được 083 vá ở mục đầu.

## Alternatives

- **Hai cuộc cho một người.** Loại: Zalo chỉ có một dòng chat, nên máy phải đoán mỗi tin thuộc cuộc nào, và đoán sai thì mất tin.
- **Đầu khách đọc cả cuộc.** Loại: lộ giá và lời của chủ nhà.
- **Lưu ai được xem.** Loại: đổi người phụ trách thì hai nơi phải khớp nhau, và quên một nơi là lộ tin.
- **Báo cho Đầu khách có tin chưa rõ phía.** Loại: chính lời báo ấy nói ra điều cần giấu.

## Consequences

- Trưởng nhóm có thêm việc gắn phía. Trong lúc chưa gắn, Đầu khách không biết khách của mình đã nhắn.
- Đầu chủ tạm mất các dòng cũ của người vừa bán vừa mua cho tới khi Trưởng nhóm gắn phía.
- Ai được giao một người lạ khi là Đầu chủ, rồi phụ trách chính người ấy với vai Đầu khách, thì có thể đoán khách từng đứng tên một căn của
  đồng nghiệp. Họ không biết căn nào và không đọc được lời phía kia. Chủ kho nhận giới hạn này trong cùng câu trả lời ở trên.
- Ai mở bảng Liên hệ vẫn thấy một người đang là chủ nhà. Hàng này không đóng chỗ ấy.
- Thêm một chuyện làm ai đó mất quyền ở một cuộc thì phải thêm một ca vào `tests/db/khach-doi-tay.db.test.ts`.
- Truy vấn quan hệ của trang Liên hệ tắt phần biên dịch của Postgres: máy ước nhầm số dòng nên từng mất 0,85 giây biên dịch cho một
  truy vấn chạy 0,2 giây.
