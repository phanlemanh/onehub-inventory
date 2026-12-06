---
schema_version: 1
feature: Bảng quyền theo vai khai và đo được cả cửa ghi theo từng cột ở cơ sở dữ liệu, bắt đầu từ việc đổi căn mà một tin trỏ tới
slug: cua-ghi-theo-cot
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, config]
status: signed-off
design_doc: _acceptance/cua-ghi-theo-cot/design.md
approved_by: Manh Phan
approved_at: 2026-12-04
---

# Acceptance Contract: cua-ghi-theo-cot

## Context

Hàng 9f của lộ trình, mở từ mục Ngoài-14 của hàng 3h (chủ kho chọn «mở hợp đồng mới», 2026-11-29). Bảng quyền của hàng 9a
khai cửa cơ sở dữ liệu theo cả bảng, và bài quét chỉ hỏi quyền trên cả bảng, nên ba quyền ghi theo cột đang có (`upi` và
`open` của `listing_units`, `open` của `listing_pending_units`) không được khai, không được đo, và một quyền theo cột mới
mở thêm thì không bài nào đỏ. Vòng này thêm khuôn cửa theo cột, khai ba cửa dưới thao tác sửa tin, cho bài quét thấy quyền
theo cột và đo từng cửa với từng vai. Không đổi quyền nào, không migration, không màn.

Thiết kế: `_acceptance/cua-ghi-theo-cot/design.md`. Luật sản phẩm chạm: SP-1 (chỉ khai và đo; cách ly giữ nguyên).

## Criteria

«Cửa cột» là một dòng `table <bảng> <quyền> (<cột>)` trong `doors.db` của bảng quyền.

- **AC-1 — Khuôn cửa cột.** Given `ontology/actions.yaml` · When `make ontology` và `make gen` chạy · Then cửa
  `table <bảng> <select|insert|update> (<cột>)` được nhận và mang nguyên sang mã sinh; kiểm khuôn đỏ, nêu tên thao tác và
  cửa, khi một cửa cột có quyền `delete` hay nhiều hơn một cột.
- **AC-2 — Đổi căn của tin có dòng của nó.** Given bảng quyền · When đọc dòng `updateListing` · Then `doors.db` có
  `table listing_units update (upi)`, `table listing_units update (open)` và `table listing_pending_units update (open)`;
  ô của `updateListing` không đổi; số dòng sống, nháp không đổi.
- **AC-3 — Cửa cột ngoài bảng thì đỏ.** Given bài quét quyền của vai API trong cơ sở dữ liệu · When chạy trên cơ sở dữ liệu
  sau mọi migration · Then mỗi quyền theo cột mà vai API có mà không có quyền ấy trên cả bảng là một cửa cột, và mọi cửa ấy
  đều được khai; cấp thêm một cột cho vai API thì bài đỏ nêu đúng cửa cột ấy; khai một cửa cột không có thật thì bài đỏ
  «khai mà không có».
- **AC-4 — Vai × cửa cột.** (cross-layer) Given sàn A có bốn người một vai và người X (Quản trị sàn ở B, Đầu chủ ở A) ·
  When mỗi người đổi `upi` của một tin sàn A sang căn khác, và đặt lại `open` của hai bảng, dưới vai API qua `withCompany`;
  và gọi «Gắn sang căn khác» qua API · Then kết quả khớp ô `updateListing`: Đầu chủ, Đầu khách, Trưởng nhóm ghi được toàn
  sàn, Quản trị sàn bị chặn và không dòng nào đổi, X như Đầu chủ; số ô cơ sở dữ liệu tăng đúng 12 (từ 232 lên 244); bỏ luật
  thu hẹp của `listing_units` trong cơ sở nháp thì bài đỏ nêu `updateListing × CompanyAdmin` ở cửa `upi`.
- **AC-5 — Sàn khác không đổi được căn của tin (SP-1).** (cross-layer) Given người Y chỉ thuộc sàn B, có quyền sửa tin ở B (thêm vai Đầu chủ ở B cho ca này), phiên ở sàn B ·
  When Y đổi `upi` của một tin sàn A dưới vai API, và gọi «Gắn sang căn khác» cho tin ấy qua API · Then không dòng nào của
  sàn A đổi và căn của tin giữ nguyên; bỏ điều kiện sàn của luật sửa `listing_units` trong cơ sở nháp thì bài đỏ nêu
  «Y đổi được căn của tin sàn A».

## Coverage

Quét bằng morphological-scan (preset test-matrix). Chân: `tests/db/bang-quyen.db.test.ts` của 9a, migration 013, 015, 020,
quyền theo cột của Postgres (`column_privileges`).

- Trục quyền theo cột của Postgres: select | insert | update | references [thước CE: tài liệu `GRANT` của Postgres 16 —
  bốn quyền cấp được theo cột] → kho dùng update; khuôn nhận select, insert, update (AC-1); references Never (kho không cấp).
- Trục cột đang cấp: `listing_units.upi` | `listing_units.open` | `listing_pending_units.open` [thước CE: grep `grant … (`
  trong `db/migrations/`] → AC-2, AC-3, AC-4.
- Trục người gọi: bốn vai | X (vai khác ở sàn khác) | Y (chỉ sàn khác, phiên sàn khác) → AC-4 | AC-4 | AC-5.
- Trục lớp: kiểm khuôn | cơ sở dữ liệu | API → AC-1 | AC-3, AC-4, AC-5 | AC-4, AC-5.
- Trục chiều sai: cột thừa | cửa khai không thật | khuôn sai | luật hở → AC-3 | AC-3 | AC-1 | AC-4, AC-5.

## Đường đo

Ngưỡng của ô cơ hội là câu giao của hàng: bài in số ô khớp `csdl-theo-bang: 244/244 ô khớp` → AC-4; cặp phá thử cột thừa
→ AC-3; ca Y → AC-5.

## Out of scope

- Luật khoá và phiên bản của việc đổi căn ở cơ sở dữ liệu (Ngoài-4 của 3h, chủ kho đã chọn Known limits).
- Chặn người có `updateListing` tự đặt `open` khác trạng thái tin khi gọi thẳng dưới vai API (Hỏi-1).
- Màn «Vai nào làm được gì» (hàng 19a); cửa API mới; quyền theo cột của vai khác vai API.

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Đổi ontology — chủ kho soi: khuôn cửa cơ sở dữ liệu của `ontology/actions.yaml` thêm dạng theo cột; dòng `updateListing`
  thêm ba cửa cột. Không thêm thao tác, ô hay thực thể.
- Ngoài-23 của 3h (cửa đổi căn chưa khai trong `ontology/actions.yaml`) đóng ở AC-2.
- Tệp ngoài vùng của hàng: `tools/ontology_actions.py` (khuôn) và `tests/db/bang-quyen-world.ts` nếu cần thêm ca thử.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-04:
  - Ngoài-1: Nếu sau này vai API được cấp quyền tham chiếu theo cột, bài quét sẽ đỏ mà bảng quyền không có cách khai hợp lệ.
  - Ngoài-2: Phép so căn của tin sàn A trước và sau ở cơ sở dữ liệu không bắt được gì; việc chặn sàn khác do phép đếm dòng đổi và ca qua API giữ.
