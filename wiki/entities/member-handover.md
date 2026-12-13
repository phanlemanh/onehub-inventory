---
type: entity
title: MemberHandover (Lần bàn giao)
links: [ontology/entities/MemberHandover.yaml, wiki/entities/member.md]
sources: ["docs/superpowers/specs/2026-12-14-khoa-nguoi-ban-giao-design.md"]
summary: một lần Trưởng nhóm chuyển trọn căn và khách của một người đã khoá cho người đang làm; hoàn tác được
---

# MemberHandover (Lần bàn giao)

## Definition

Một lần bàn giao của sàn: Trưởng nhóm chuyển mọi căn và mọi khách mà một người đã khoá còn giữ cho người đang làm — căn
cho một Đầu chủ, khách cho một thành viên — trong một giao dịch. Lần bàn giao hoàn tác được. Riêng của ta; RESO không có
khái niệm này.

## Rules

- Chỉ bàn giao người đã khoá ở sàn ấy, và chỉ cho người của cùng sàn còn đang làm.
- Người nhận căn là Đầu chủ đang làm; người nhận khách là thành viên đang làm bất kỳ (Hỏi-3 của hàng 18a).
- Hoàn tác chỉ trả những dòng người nhận chưa đổi; dòng đã đổi giữ nguyên và được đếm.
- Cách ly theo sàn như mọi bảng của sàn (SP-1).

## Where in the code

- Bảng `member_handovers`, `member_handover_items` và các hàm bàn giao, hoàn tác:
  `db/migrations/038_khoa_nguoi_ban_giao.sql`.
- Logic và đường `/api/v1/handovers`: `src/modules/identity/`.
- Màn Cài đặt › Bàn giao: `src/app/(app)/settings/handover/`.

## History

Hàng 18a, 14/12/2026: khoá người đã nghỉ và bàn giao trọn căn, khách của họ (hồ sơ `_acceptance/khoa-nguoi-ban-giao/`).
