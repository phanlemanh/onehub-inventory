---
type: entity
title: ContactNumber (Số của liên hệ)
links:
  [
    ontology/entities/ContactNumber.yaml,
    wiki/decisions/0103-giao-va-quyen-hop-thu.md,
    wiki/entities/conversation.md,
  ]
sources:
  ["_acceptance/hop-thu-giao-va-quyen/design.md", "_acceptance/hop-thu-giao-va-quyen/contract.md"]
summary: một số trong sổ của một liên hệ, ghi cho ai, ghi lúc nào, bỏ lúc nào
---

# ContactNumber (Số của liên hệ)

## Definition

Một số điện thoại của một liên hệ, kèm nguồn của nó: ghi cho liên hệ nào, lúc nào, bỏ lúc nào. Danh sách số đang dùng vẫn là của
`Contact`; bảng này chỉ trả lời câu «số này có chắc là của chủ nhà không». Không hiện trên màn. Riêng của ta.

## Rules

- Số bỏ đi thì chữ số bị xoá ngay, chỉ còn lúc bỏ. Ghi lại đúng số ấy là một số mới.
- Gộp hai liên hệ thì số sang liên hệ được giữ, vẫn mang giờ ghi và bên cũ của nó. Không biết bên nào thì để trống, và số ấy không
  chứng minh được gì.
- Xoá dữ liệu cá nhân của liên hệ thì mọi dòng số của người ấy mất.

## Where in the code

`db/migrations/074_giao_va_quyen_hop_thu.sql`: một trigger trên `contacts` ghi bảng này, dù sửa từ màn nào hay từ tệp nhập.

## History

- 2026-12-24: khai ở hàng ZL-3 (`hop-thu-giao-va-quyen`), quyết định 0103.
