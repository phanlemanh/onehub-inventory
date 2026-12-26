---
type: entity
title: ConversationViewer (Người đang mở)
links:
  [
    ontology/entities/ConversationViewer.yaml,
    wiki/decisions/0103-giao-va-quyen-hop-thu.md,
    wiki/entities/conversation.md,
  ]
sources:
  ["_acceptance/hop-thu-giao-va-quyen/design.md", "_acceptance/hop-thu-giao-va-quyen/contract.md"]
summary: ai đang mở một cuộc trò chuyện, để hai người không trả lời chồng nhau
---

# ConversationViewer (Người đang mở)

## Definition

Một người của sàn đang mở một cuộc trò chuyện và lần cuối thấy họ ở đó. Không phải người phụ trách cuộc, cũng không phải lịch sử ai đã
đọc. Riêng của ta.

## Rules

- Mỗi người một dòng ở một cuộc; mở tiếp thì dòng ấy được làm mới.
- Dòng không được làm mới trong 45 giây thì coi như không còn mở.
- Người ta không bao giờ đọc thấy chính mình cũng đang mở cuộc ấy.
- Người vừa mất quyền đọc cuộc thì không còn được nêu tên, kể từ lần hỏi kế của người khác.

## Where in the code

Bảng ở `db/migrations/074_giao_va_quyen_hop_thu.sql`; cửa đọc cuộc trò chuyện làm mới dòng. Ai còn được
nêu tên: `db/migrations/077_ten_nguoi_dang_mo_cuoc.sql`.

## History

- 2026-12-24: khai ở hàng ZL-3 (`hop-thu-giao-va-quyen`), quyết định 0103.
- 2026-12-26: người mất quyền đọc không còn được nêu tên; trước đó tên còn tới 45 giây sau nhịp cuối.
