---
type: entity
title: NumberLookup (Lần tìm theo số)
links:
  [
    ontology/entities/NumberLookup.yaml,
    wiki/decisions/0103-giao-va-quyen-hop-thu.md,
    wiki/entities/conversation.md,
  ]
sources:
  ["_acceptance/hop-thu-giao-va-quyen/design.md", "_acceptance/hop-thu-giao-va-quyen/contract.md"]
summary: Zalo trả lời gì cho một số, hỏi từ một tài khoản của sàn
---

# NumberLookup (Lần tìm theo số)

## Definition

Kết quả của việc tìm một số trên Zalo: ra cuộc trò chuyện nào, hay không ra ai; lần đầu và lần cuối. Khác `MessagingTask`, là lần nhờ
dịch vụ đi tìm. Không giữ số, không giữ tên. Không hiện trên màn. Riêng của ta.

## Rules

- Mỗi câu trả lời một dòng. Trả lời y như cũ thì chỉ dời giờ cuối; trả lời khác là dòng khác.
- Mã của một người trên Zalo chỉ đúng với một tài khoản của sàn, nên dòng nào cũng mang tài khoản đã hỏi.
- Mất cùng cuộc trò chuyện, và mất cùng số của liên hệ bị xoá dữ liệu.

## Where in the code

`db/migrations/074_giao_va_quyen_hop_thu.sql`. Khoá gửi đọc bảng này; luật thuần ở `_acceptance/hop-thu-giao-va-quyen/rang/khoa/luat.mjs`.

## History

- 2026-12-24: khai ở hàng ZL-3 (`hop-thu-giao-va-quyen`), quyết định 0103.
