---
type: entity
title: ConversationCard (Thẻ căn trong tin)
links:
  [
    ontology/entities/ConversationCard.yaml,
    wiki/decisions/0106-the-can-va-anh-tu-hop-thu.md,
    wiki/entities/conversation.md,
  ]
sources:
  ["_acceptance/the-can-va-anh-chu-gui/design.md", "_acceptance/the-can-va-anh-chu-gui/contract.md"]
summary: căn mà Đầu chủ kèm vào một tin nhắn chủ nhà, và phần chữ đã đi
---

# ConversationCard (Thẻ căn trong tin)

## Definition

Căn mà Đầu chủ kèm vào một tin nhắn chủ nhà: căn nào, phần chữ về căn đã đi, và một dấu để biết căn còn như lúc bấm không. Chủ nhà chỉ
nhận chữ. Không phải đường dẫn «Gửi cho khách». Riêng của ta.

## Rules

- Chữ của thẻ dựng từ đúng luật che của «Gửi cho khách»: không mã căn, không tầng chính xác, không giá đáy, không tên hay số ai.
- Chỉ Đầu chủ kèm được, và chỉ kèm căn mình giữ của chính chủ nhà đang nhắn, đang chào và đủ điều kiện gửi.
- Căn khác thứ vừa xem thì tin không đi, cả lúc bấm lẫn lúc dịch vụ Zalo nhận việc. Không gì tự thay thẻ mới.
- Mỗi tin nhắn chủ nhà mang nhiều nhất một thẻ. Thẻ không sửa, không xoá lẻ; nó mất cùng tin.

## Where in the code

Bảng `conversation_cards` và luật của nó ở `db/migrations/081_hop_thu_the_can_va_anh_chu_gui.sql`; phần chữ ở
`src/modules/sharing/unit-card.ts`.

## History

- 2026-12-25: khai ở hàng ZL-7 (`the-can-va-anh-chu-gui`), quyết định 0106.
