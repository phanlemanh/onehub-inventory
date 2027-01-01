---
type: entity
title: ConversationCard (Thẻ căn trong tin)
links:
  [
    ontology/entities/ConversationCard.yaml,
    wiki/decisions/0106-the-can-va-anh-tu-hop-thu.md,
    wiki/decisions/0108-gui-can-cho-khach-qua-zalo-cua-san.md,
    wiki/entities/conversation.md,
  ]
sources:
  [
    "_acceptance/the-can-va-anh-chu-gui/design.md",
    "_acceptance/the-can-va-anh-chu-gui/contract.md",
    "_acceptance/gui-can-qua-zalo-cua-san/contract.md",
  ]
summary: căn đi trong một tin nhắn chủ nhà hay tin gửi khách, và phần chữ đã đi
---

# ConversationCard (Thẻ căn trong tin)

## Definition

Căn đi trong một tin từ Zalo của sàn: căn nào, phần chữ về căn đã đi, và một dấu để biết căn còn như lúc bấm không. Tin nhắn chủ nhà
mang một căn, do Đầu chủ kèm (hàng ZL-7); tin gửi khách mang tới mười căn (hàng ZL-8). Người nhận chỉ nhận chữ. Không phải đường dẫn
«Gửi cho khách». Riêng của ta.

## Rules

- Chữ của thẻ dựng từ đúng luật che của «Gửi cho khách»: không mã căn, không tầng chính xác, không giá đáy, không tên hay số ai.
- Tin nhắn chủ nhà: chỉ Đầu chủ kèm được, và chỉ kèm căn mình giữ của chính chủ nhà đang nhắn, đang chào và đủ điều kiện gửi.
- Tin gửi khách: ai có quyền gửi căn cho khách ấy (`sendListings`) thì gửi được căn mình đọc được, dù ai giữ căn. Tới mười
  căn, đánh số từ 1 theo thứ tự đã tích.
- Căn khác thứ vừa xem thì tin không đi, cả lúc bấm lẫn lúc dịch vụ Zalo nhận việc. Không gì tự thay thẻ mới. Ở tin gửi khách, một căn
  khác thì cả tin dừng, và cạnh căn ấy ghi vì sao; đổi người giữ hay chủ nhà thì không tính.
- Căn trong một tin gửi khách đang đi, đã đi hay chưa rõ thì không xoá được.
- Mỗi tin nhắn chủ nhà mang nhiều nhất một thẻ. Thẻ không sửa, không xoá lẻ; nó mất cùng tin.

## Where in the code

Bảng `conversation_cards` và luật của nó ở `db/migrations/081_hop_thu_the_can_va_anh_chu_gui.sql`, phần gửi khách ở
`db/migrations/086_gui_can_qua_zalo.sql`; phần chữ ở `src/modules/sharing/unit-card.ts` và `src/modules/sharing/units-message.ts`.

## History

- 2026-12-25: khai ở hàng ZL-7 (`the-can-va-anh-chu-gui`), quyết định 0106.
- 2026-12-30: thêm tin gửi khách mang tới mười căn, hàng ZL-8 (`gui-can-qua-zalo-cua-san`), quyết định 0108.
