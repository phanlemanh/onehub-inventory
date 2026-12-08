---
type: entity
title: OwnerPhoneReveal (Dấu mở số)
links: [ontology/entities/OwnerPhoneReveal.yaml]
sources: ["_acceptance/so-chu-nha/design.md", "docs/tri-thuc/wiki/chu-de/lien-he.md"]
summary: dấu một người mở số chủ nhà của một lần chào, không mang số
---

# OwnerPhoneReveal (Dấu mở số)

## Definition

Mỗi lần một người bấm «Hiện số» trên phần «Chủ nhà» của hồ sơ căn là một dấu: ai, lần chào nào, liên hệ nào, lúc nào. Dấu
không giữ số hay tên — ghi việc, không ghi nội dung (AGENTS.md). Riêng của ta; RESO không có khái niệm này.

## Rules

- Không cột nào giữ số hay tên.
- Số chỉ được trả trong chính giao dịch ghi dấu; ghi dấu hỏng thì không trả số.
- Cách ly theo sàn như mọi bảng của sàn (SP-1).

## Where in the code

Bảng `owner_phone_reveals` (`db/migrations/022_chu_nha_cua_can.sql`); lệnh mở số ở `src/modules/contacts/owners-http.ts`.

## History

Khai ngày 05/12/2026 ở hàng 13 `so-chu-nha` (`_acceptance/so-chu-nha/`).
