---
type: entity
title: ConversationPhoto (Ảnh từ tin nhắn)
links:
  [
    ontology/entities/ConversationPhoto.yaml,
    wiki/decisions/0106-the-can-va-anh-tu-hop-thu.md,
    wiki/entities/conversation.md,
    wiki/entities/listing-photo.md,
  ]
sources:
  ["_acceptance/the-can-va-anh-chu-gui/design.md", "_acceptance/the-can-va-anh-chu-gui/contract.md"]
summary: ảnh nào của căn được lấy từ tin nào của chủ nhà
---

# ConversationPhoto (Ảnh từ tin nhắn)

## Definition

Dấu nói một ảnh của căn được lấy từ tin nào của chủ nhà, ai bấm, lúc nào. Bản thân ảnh vẫn là `ListingPhoto`. Riêng của ta.

## Rules

- Chỉ Đầu chủ thêm được, chỉ vào căn mình giữ, và luôn vào ngăn Nội bộ. Sang «Gửi được» là một lần bấm khác, ở hồ sơ căn.
- Một tin có nhiều nhất một ảnh còn dùng ở mỗi căn. Cơ sở dữ liệu giữ luật ấy, ở phía ảnh của căn.
- Người đọc được cuộc mà không giữ căn chỉ biết ảnh đã vào một căn khác, không biết căn nào.
- Chủ nhà xin xoá dữ liệu thì cuộc trò chuyện mất, dấu này mất theo, và ảnh của họ mất theo luật ở `wiki/entities/listing-photo.md`.
  Cuộc của người lạ hết hạn 30 ngày không đụng ảnh nào của căn.

## Where in the code

Bảng `conversation_photos` và luật của nó ở `db/migrations/081_hop_thu_the_can_va_anh_chu_gui.sql`.

## History

- 2026-12-25: khai ở hàng ZL-7 (`the-can-va-anh-chu-gui`), quyết định 0106.
