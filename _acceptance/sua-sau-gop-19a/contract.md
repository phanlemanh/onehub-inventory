---
schema_version: 1
feature: Ba nợ hàng 19a để lại trên main được trả — migration 032 áp được bằng vai chủ không siêu vai, bài Cài đặt khớp hai mục mới, và quyền của vai danh tính trên nhật ký quản trị khớp bài an ninh theo lời chủ kho
slug: sua-sau-gop-19a
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [config, ci]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-10
design_doc: docs/superpowers/specs/2026-12-10-sua-sau-gop-19a-design.md
---

# Acceptance Contract: sua-sau-gop-19a

## Context

PR #256 (hàng 19a) gộp khi các ô CI trên Postgres bị bỏ qua trên PR nháp, để lại ba nợ trên `main` (LUAT đợt G-0912-80,
G-1012-1, G-1012-2). Chủ kho 10/12 «Mở dãy I»: được sửa thẳng tệp `032` — ngoại lệ có lý do của luật «migration đã commit
không sửa» (032 chưa áp lên môi trường dùng chung nào; sổ migration ghi theo tên). Móc của kho chặn máy sửa tệp ấy; chủ
kho tự áp bản vá máy soạn (G-1012-4). Số `033` để dành cho hàng NT-G, không dùng.

Source input: lời giao của phiên G (10/12) và LUAT đợt macbook.

## Criteria

- AC-1: Given cụm Postgres riêng và vai chủ không siêu vai như Supabase, When áp mọi migration của `db/migrations/`, Then
  vai ấy áp hết (không «permission denied for schema app») và trạng thái cuối — chủ và quyền của mọi bảng, hàm, schema,
  quyền mặc định — giống hệt khi siêu vai áp, trừ tên chủ; và đối chứng: ở `main` a0fdf1d4 (chưa có cặp grant/revoke)
  cùng bài đỏ với «psql:<stdin>:185: ERROR: permission denied for schema app».
- AC-2: Given Quản trị sàn đăng nhập trên Postgres của dãy, When mở Cài đặt, Then nhóm «Sàn» liệt đúng thứ tự: Thành viên,
  Bảng quyền, Nhật ký quản trị, Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ khớp, Mẫu nhập, Thuế phí; và ca chặn:
  Môi giới bên mua KHÔNG thấy ba mục chỉ Quản trị sàn mở (Thành viên, Bảng quyền, Nhật ký quản trị) — nhóm của người ấy là
  đúng danh sách trên bỏ ba mục. Mọi khẳng định khác của bài giữ nguyên.
- AC-3: Given lối chủ kho chọn ở Cổng Phạm vi cho quyền của `quy_hang_identity` trên `admin_events`, When chạy
  «vai-ham-danh-tinh-hep» (cùng bản phá «vai-ham-doc-them») và «vai-api-khong-ghi-thang», Then cả ba ra đúng kỳ vọng
  (hai ca xanh, bản phá đỏ đúng thông điệp) và tập quyền vai danh tính được phép bằng ĐÚNG tập lối ấy định — không ô
  UPDATE hay DELETE nào trên `admin_events`, không bảng nào khác.
- AC-4: Given PR từ `fix/sua-sau-gop-19a` chứa đỉnh `main`, When CI chạy, Then mọi ô xanh GỒM các ô `e2e-db-phan (…)` và
  `cach-ly-bai-db` — không ô nào bị bỏ qua.
- AC-5: Given kho sau vòng, When đọc `wiki/incidents/2026-12-09-ba-no-sau-gop-19a.md`, Then trang có bốn mục theo khuôn sự
  cố, gọi tên gốc chung (ô `e2e-db*` bị bỏ qua trên PR nháp), ghi ngoại lệ «sửa migration đã commit» kèm lời chủ kho 10/12
  và việc chủ kho tự áp bản vá; trang và mô tả PR ghi rằng bản sửa này mở đường cho `make deploy` áp 032 — lần đưa bản
  thử kế tiếp sẽ áp nó và dòng chép dấu mở số ở bản thử mang vai hiện tại — và rằng 032 không lên bản chính thức trước
  bản sửa vai chép (hàng riêng hoặc gộp, quyết ở Cổng Phạm vi của hàng ấy); điều kiện này KHÔNG có máy giữ, chỉ giữ bằng
  lời dặn ở trang sự cố, mô tả PR và gói G trình trước khi xin duyệt bản chính thức; và `make check` xanh. Ca chặn: trang
  thiếu một trong bốn mục thì `make check` đỏ (wiki-lint).
- AC-6: Given diff của vòng so với `origin/main`, When đọc ba tệp bài bị sửa, Then `mot-cho-cai-dat.spec.ts` chỉ đổi danh
  sách mục nhóm «Sàn» và tập mục chỉ Quản trị sàn mở, không mất dòng `expect` nào; hai bài «vai hẹp» chỉ đổi đúng các ô
  lối chủ kho chọn định (lối A: thêm `admin_events` với SELECT, INSERT) — không ô UPDATE hay DELETE, không bảng khác.

## Coverage

Bỏ quét không gian: ba nợ đã gọi tên, mỗi nợ một tiêu chí, cộng lưới CI và trang sự cố — xem dòng `descope` «bỏ
coverage-scan» trong `decisions.jsonl`.

## Out of scope

- Vai chép sai ở dòng chép dấu mở số (G-0912-78 a) — trừ khi chủ kho nhận ở Cổng Phạm vi (Hỏi-2); máy khuyên để một
  hàng riêng hoặc gộp vào hàng khác, quyết ở Cổng Phạm vi của hàng ấy.
- Ba chỗ nuốt lỗi 500 và ba bài yếu của 19a (G-0912-78 b, c) — hàng `quet-lai-lop-bai-do-tren-main`.
- Đổi móc `guard-edits.sh`, luật CI cho PR nháp, hay bất kỳ tệp `src/` nào.

## Notes

- Đường đo: hàng không đi từ Cổng Đáng (không `opportunity.md`) — không bảng ngưỡng.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-10:
  - Ngoài-1: Công cụ chạy ba phép đo cơ sở dữ liệu có công tắc chỉ in lệnh; ai bật công tắc ấy thì ba phép đo báo đạt mà không chạy bài. Hàng quet-lai-lop-bai-do-tren-main gỡ công tắc.
  - Ngoài-3: Phép kiểm diff của bài chưa chặn mọi kiểu sửa lạ trong bài Cài đặt; bản này đúng như đã duyệt.
  - Ngoài-4: Phép kiểm chỉ đếm số khẳng định chứ không đối chiếu từng khẳng định, nên đổi một lấy một có thể lọt.
  - Ngoài-5: Phép kiểm chỉ dò vài kiểu đổi quen ở bài quyền, chưa có danh sách trắng viết trước.
