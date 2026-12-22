---
schema_version: 1
feature: "Luật RLS hỏi quyền một lần mỗi câu thay vì mỗi dòng, để Hôm nay đọc kịp dưới 300 ms trên máy CI"
slug: doc-moc-nhac-nhanh-e10-cua
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-21
design_doc: _acceptance/doc-moc-nhac-nhanh-e10-cua/design.md
---

# Acceptance Contract: doc-moc-nhac-nhanh-e10-cua

## Context

Bài đo E10 của DT-3 đỏ trên máy CI (529 ms và 535 ms, ngưỡng 300 ms). Chẩn đoán trên Mini M6: 175 trong 236 ms là luật RLS
`listing_events_read_by_permission` gọi `app.allowed('viewListings')` cho từng dòng. Bọc lời gọi thành câu select con
(tiền lệ migration 062) thì quyền được hỏi một lần mỗi câu. **Ai đọc được gì không đổi; chỉ đổi lúc tính quyền.** Hợp đồng
nháp viết theo lối (a) của Hỏi-1 (bọc cả 65 luật trên 28 bảng còn gọi `app.allowed` theo dòng, danh sách ở `lop-luat-hoi-quyen-tung-dong.md`); chủ kho chọn (b) thì AC-2, AC-3 thu về
một luật `listing_events_read_by_permission`.

## Acceptance criteria

- **AC-1** — Given hai sàn A, B với căn, việc trong sổ, liên hệ và cuộc gọi, trên một cơ sở dữ liệu dừng ở migration 062
  và một cơ sở dữ liệu đã chạy 063, When mười một người (một vai, hai vai, hai sàn, người ngoài, người bị khoá, người bị
  gỡ, phiên chưa chọn sàn, …) đọc listing_events, listings, contacts và owner_calls, và thêm, sửa dòng của listing_events
  và listings ở sàn mình và sàn kia, Then ở cả hai cơ sở dữ liệu mỗi người đọc đúng số dòng ghim trước (khác 0 với người có
  quyền; 0 với người không quyền và với dòng của sàn kia), và mỗi lần ghi được nhận hay chặn như nhau, chặn thì mã 42501.
  When một 063 mẫu bỏ vế `company_id = app.current_company_id()` ở một luật, Then bài đỏ và gọi tên luật. (cross-layer)
- **AC-2** — Given cơ sở dữ liệu sau mọi migration, When quét `pg_policies` (qual và with_check), Then mọi lời gọi
  `app.allowed` có đúng dạng `( SELECT app.allowed('<chữ>'::text) AS allowed)` — đối số là hằng chữ, không có FROM; và với
  mỗi bảng có luật như vậy, kế hoạch một câu đọc dưới vai ứng dụng không có SubPlan chứa `app.allowed`. When một luật mẫu
  gọi thẳng, hay bọc bằng câu con tương quan có FROM, Then bài đỏ và gọi tên luật.
- **AC-3** — Given `pg_policies` của cơ sở dữ liệu dừng ở 062 và của cơ sở dữ liệu sau 063, When so từng luật trên mọi cột
  (tablename, policyname, permissive, roles, cmd, qual, with_check), Then chỉ luật có lời gọi `app.allowed` trần đổi, và chỉ
  ở qual hay with_check, đúng chỗ bọc câu con (bỏ câu con thì ra biểu thức cũ); không luật nào thêm, mất, hay đổi permissive,
  roles, cmd; chạy 063 lần hai không đổi gì. When một luật RESTRICTIVE thành PERMISSIVE, Then bài đỏ và gọi tên luật.
- **AC-4** — Given câu đọc việc đổi trạng thái của Hôm nay (`STATUS_EVENTS`), When xem kế hoạch dưới vai ứng dụng, Then
  `app.allowed` nằm trong một InitPlan tính một lần, không nằm trong Filter từng dòng.
- **AC-5** — Given bài E10 giữ nguyên tệp (300 căn, 5.000 việc, ngưỡng 300 ms), When chạy trên máy CI của PR (job e2e-db-phan
  cach-ly-bai-db, đúng sha của PR), Then trung vị dưới 300 ms; và trên Mini M6 trung vị `readToday` giảm ít nhất 40% so với
  mốc 238 ms của `chan-doan-e10.txt`.
- **AC-6** — Given bộ kiểm cách ly (`db/scripts/cach-ly.sh`) và bài bảng quyền dưới DB, When chạy sau 063, Then xanh.
- **AC-7** — Given các ca khó của sổ việc (một căn qua nhiều trạng thái, nhiều việc cùng thời điểm, việc khác loại,
  việc thiếu hay rỗng đích trạng thái, căn của sàn khác, mã căn không có), When Hôm nay đọc trạng thái bằng câu mới,
  Then câu ấy ra đúng các dòng và đúng thứ tự của câu `distinct on` cũ; và E10 dùng `listing_events_listing_idx` ở mọi
  lần chạy. Câu sai thứ tự hay vẫn là câu cũ thì đỏ.

## Vai × Màn

Hợp đồng không khai màn sản phẩm: vòng chỉ đổi lúc cơ sở dữ liệu tính quyền (một lần mỗi câu thay vì mỗi dòng) trong 65
luật RLS, không chạm giao diện. Vòng không đổi vai nào vào màn nào, và không đổi vai nào đọc hay ghi được dòng nào: mọi
màn mở hay chặn với mọi vai đúng như trước 063. AC-1 chứng điều đó trên bốn bảng bằng số dòng ghim trước, ở cơ sở dữ liệu
dừng ở 062 và cơ sở dữ liệu sau 063.

## Coverage

- Trục 1 — người đọc: một vai · hai vai · sàn khác · người ngoài · bị khoá · bị gỡ · chưa chọn sàn (AC-1).
- Trục 2 — bảng đại diện của luật bọc: sổ việc · căn · liên hệ · cuộc gọi (AC-1); mọi luật còn lại qua bài quét (AC-2, AC-3).
- Trục 3 — lệnh: đọc (using) · thêm, sửa (with check) chạy thật trên hai bảng (AC-1) · mọi luật qua bài quét và so cột (AC-2, AC-3, AC-6).
- Trục 5 — dạng hỏng của 063: bỏ vế theo sàn · RESTRICTIVE thành PERMISSIVE · bọc tương quan · gọi trần (AC-1, AC-2, AC-3).
- Trục 4 — nơi đo tốc độ: Mini M6 · máy CI (AC-5).
- Trục 6 — câu đọc trạng thái mới: nhiều trạng thái · cùng thời điểm · khác loại · thiếu đích · sàn khác · mã không có (AC-7).

## Out of scope

- Nới ngưỡng 300 ms của E10 (chỉ chủ kho cho nới; hàng này giữ nguyên).
- Đổi chỉ mục của Hôm nay, và mọi câu đọc của Hôm nay ngoài câu đọc trạng thái (`STATUS_EVENTS`). Câu đọc trạng thái
  được mở ở Hỏi-2 (chủ kho, 21/12): sau 063 kế hoạch của nó lật sang chỉ mục theo sàn, nên nó được viết lại (AC-7).
- Đổi ai được làm gì trong bảng quyền (`ontology/actions.yaml`, migration 006).

## Notes

- Chẩn đoán: `chan-doan-e10.txt`. Quét lớp ngưỡng thời gian: `quet-lop-nguong-thoi-gian.md`.
- Tiền lệ: `db/migrations/062_can_cho_hoi_quyen_mot_lan.sql`, `tests/db/can-cho-hoi-quyen-mot-lan.db.test.ts`.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-22:
  - AC-6 (mục trong hợp đồng): ở commit đã chấm, bài 19a của `tests/db/cach-ly.db.test.ts` đỏ vì còn tìm dòng cũ của bộ quét cách ly;
    luật quyền không sai. Bài được sửa ngay sau chữ ký, trên cùng PR.
  - Ngoài-2: ghi chú của một hằng số trong bài kiểm nói sai con số sau lần gộp nhánh chính.
  - Ngoài-4, Ngoài-10: bài đo câu đọc trạng thái của Hôm nay đo trên một bản chép của câu ấy; đổi câu thật mà quên bản chép thì
    bài vẫn xanh.
  - Ngoài-5, Ngoài-11: lời báo «bọc tương quan» của bài quét luật quyền chỉ được thử trên chuỗi viết tay, chưa đi qua PostgreSQL.
  - Ngoài-6, Ngoài-7: bảy phép đo cùng chạy `rang/chay.sh` mà không khai tệp ấy, nên sửa tệp ấy về sau có thể không làm chúng chạy lại.
  - Ngoài-8: ghi chú của bộ quét cách ly còn trỏ migration cũ cho 65 biểu thức mà migration 063 đặt lại.
  - Ngoài-9, Ngoài-12: thẻ Cổng Phạm vi còn ghi phạm vi trước khi đếm lại và trước Hỏi-2; phạm vi đúng nằm ở hợp đồng và sổ quyết định.
