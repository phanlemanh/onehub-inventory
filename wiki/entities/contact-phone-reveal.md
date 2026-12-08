---
type: entity
title: ContactPhoneReveal (Dấu mở số liên hệ)
links: [ontology/entities/ContactPhoneReveal.yaml]
sources: ["_acceptance/lien-he-tren-luoi/design.md"]
summary: dấu một người mở số đủ của một liên hệ trên màn Liên hệ, không mang số
---

# ContactPhoneReveal (Dấu mở số liên hệ)

## Definition

Mỗi lần một người bấm «Hiện số» trên màn Liên hệ là một dấu: ai, liên hệ nào, lúc nào. Dấu không giữ số hay tên — ghi việc,
không ghi nội dung (AGENTS.md). Khác [Dấu mở số](owner-phone-reveal.md), là dấu mở số từ phần «Chủ nhà» của hồ sơ căn.
Riêng của ta; RESO không có khái niệm này.

## Rules

- Không cột nào giữ số hay tên.
- Chỉ chính người mở ghi dấu của mình, và chỉ cho liên hệ mà hàm `app.contact_phones` cho người ấy thấy số.
- Số chỉ được trả trong chính giao dịch ghi dấu; ghi dấu hỏng thì không trả số.
- Cách ly theo sàn như mọi bảng của sàn (SP-1).

## Where in the code

Bảng `contact_phone_reveals` (`db/migrations/028_lien_he_tren_luoi.sql`); lệnh mở số ở
`src/modules/contacts/contacts-http.ts`.

## History

Khai ngày 07/12/2026 ở hàng 13a `lien-he-tren-luoi` (`_acceptance/lien-he-tren-luoi/`).
