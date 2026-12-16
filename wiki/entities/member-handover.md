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
- Người không còn giữ căn hay khách nào thì không bàn giao được: máy chủ từ chối và không ghi lần bàn giao rỗng, để
  «Hoàn tác» luôn trả đúng lần đã chuyển dòng.
- Căn đã xoá ở lại với người giữ nó lúc xoá: bàn giao và hoàn tác bỏ qua nó, danh sách không đếm nó. Người chỉ còn căn đã
  xoá thì không phải chọn người nhận căn (chủ kho trả lời ở hàng 18b, 16/12/2026).
- Hoàn tác chỉ trả những dòng người nhận chưa đổi; dòng đã đổi giữ nguyên và được đếm.
- Không ai gỡ một lần bàn giao: hoàn tác chỉ đánh dấu, dòng và các mục của nó ở lại làm lịch sử (Hỏi-D của hàng 18a).
- Ai được xem danh sách bàn giao: thao tác `listHandovers`, cùng vai với bàn giao (Trưởng nhóm), xem ngay trên trang Bàn
  giao (Hỏi-E).
- Cách ly theo sàn như mọi bảng của sàn (SP-1).

## Where in the code

- Bảng `member_handovers`, `member_handover_items` và các hàm bàn giao, hoàn tác:
  `db/migrations/038_khoa_nguoi_ban_giao.sql`, vá ở `db/migrations/039_va_bao_mat_khoa_ban_giao.sql`
  và `db/migrations/042_tu_choi_ban_giao_rong.sql`, bỏ qua căn đã xoá ở `db/migrations/048_ban_giao_bo_qua_can_da_xoa.sql`
  (quyết định [0083](../decisions/0083-khoa-o-cua-sang-cong-ty.md)).
- Logic và đường `/api/v1/handovers`: `src/modules/identity/`.
- Màn Cài đặt › Bàn giao: `src/app/(app)/settings/handover/`.

## History

Hàng 18a, 14/12/2026: khoá người đã nghỉ và bàn giao trọn căn, khách của họ (hồ sơ `_acceptance/khoa-nguoi-ban-giao/`).

Hàng 18b, 16/12/2026: một căn đã xoá không còn làm hỏng cả lần bàn giao hay hoàn tác
(hồ sơ `_acceptance/sua-go-xoa-du-lieu/`).
