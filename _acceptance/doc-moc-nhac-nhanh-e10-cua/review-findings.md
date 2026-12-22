# Review findings: doc-moc-nhac-nhanh-e10-cua (round 3)

## Trong hợp đồng

- **Signed break test of row 19a fails at HEAD: it still looks for the pre-063 bare admin_events line in cach-ly.sql** — `tests/db/cach-ly.db.test.ts:526` · medium · AC: AC-6
  Commit 76fe274dd rewrote the isolation whitelist line in db/tests/cach-ly.sql (line 250) to the wrapped form '(( SELECT app.allowed(''viewAdminLog''::text) AS allowed) IS NOT NULL)'. The test at tests/db/cach-ly.db.test.ts:526-528 still asserts that the suite contains the old text "('admin_events', 'admin_events_read_by_permission', '(app.allowed(''viewAdminLog''::text) IS NOT NULL)')". I reproduced the failure at HEAD: `npx vitest run -c vitest.db.config.ts tests/db/cach-ly.db.test.ts -t "admin log break file"` fails on toContain. No other test or tool still matches the bare text. This is already recorded in _acceptance/doc-moc-nhac-nhanh-e10-cua/review-findings.md as an open item and is still not fixed at 58f93d892, so the tests/db CI job (cach-ly-bai-db) stays red for this branch.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **CI after round 2: signed undo measure E7 of row NT-K2 is unstable on its ratio — every size is faster, and t(1600)/t(400) now swings around the ceiling of 6 (7.05, 6.79, then 3.42)**
  Người dùng thấy gì: Hoàn tác lần nhập nhanh hơn ở mọi cỡ: 1.600 căn còn 0,72 s trên CI (trước 1,67 s) và 0,38 s trên Mini M6-01, xa trần 15 s. Nhưng tỉ số 1.600/400, với trần 6 anh chốt ở Hỏi-1 của hàng ấy, nay nhảy quanh trần: hai lần đỏ, một lần xanh, nên CI của #393 lúc đỏ lúc xanh.
  Căn cứ: Số từng cỡ (trung vị 400 / 800 / 1.600 căn): main trên CI 0,34 / 0,72 / 1,67 s, tỉ số 4,85; #393 trên CI 0,10 / 0,24 / 0,72 s, tỉ số 7,05; chạy lại lặng trên Mini M6-01 0,06 / 0,13 / 0,38 s, tỉ số 6,79; CI ở 875616c4c 0,07 / 0,11 / 0,23 s, tỉ số 3,42 (xanh). Khi cả ba cỡ dưới một giây, vài chục mili giây lệch ở cỡ 400 đủ lật tỉ số. Phần 063 bỏ đi là 0,24 s ở 400 căn và 0,95 s ở 1.600 căn, tức tăng đúng theo số căn; phần còn lại vốn đã tăng nhanh hơn tuyến tính (tỉ số khoảng 7) và trước đây bị phần tuyến tính che.
  file: `tests/db/hoan-tac-lan-nhap-lon.db.test.ts`
  severity: medium
  Đề xuất: new-contract — mở hàng riêng cho hàng NT-K2: làm tỉ số đo được ổn định khi thời gian đã dưới một giây (thêm lượt chạy hay cỡ lớn hơn), và xem phần tăng nhanh hơn tuyến tính của hoàn tác; giữ nguyên trần 6 và 15 s anh đã chốt, không nới thước để #393 qua. Lối khác: anh đổi luật tỉ số của Hỏi-1 (ví dụ chỉ xét khi t(1.600) ≥ một mốc giây), nhưng đó là nới một thước đã ký.

- **BARE_AT_062 docstring no longer matches what the constant counts after the main merge**
  Người dùng thấy gì: Không ảnh hưởng gì đến người dùng. Chỉ có một dòng ghi chú trong bài kiểm tra mô tả sai con số, có thể làm người đọc sau hiểu nhầm.
  Căn cứ: Hậu quả bằng không với người dùng, không mất hay lộ dữ liệu, và sửa lại dòng ghi chú bất cứ lúc nào cũng rẻ.
  file: `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **gan-can-tra-mot-tin's count break check no longer catches its own broken copy after 063**
  Người dùng thấy gì: Một bài tự kiểm của tính năng gắn căn không còn phát hiện được lỗi đọc cả danh sách căn của sàn sau thay đổi này. Người dùng chưa thấy gì khác, nhưng lỗi loại đó về sau có thể lọt qua mà không ai biết.
  Căn cứ: Không mất hay lộ dữ liệu hiện tại, nhưng lưới an toàn bị yếu đi và cần cách đo mới nên đáng làm thành việc riêng, không sửa nhanh trong vòng này.
  file: `tests/db/gan-can-tra-mot-tin.db.test.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 1 (đo chỉ dẫn thay vì đầu ra): nhóm mot-lan (E7) lập kế hoạch cho một bản chép tay của STATUS_EVENTS, chỉ được giữ bằng cách grep tệp nguồn, không lấy câu SQL thật được gửi đi**
  Người dùng thấy gì: Bài kiểm tra tốc độ trang Hôm nay đo trên bản sao của câu đọc chứ chưa chắc là câu thật. Nếu sau này câu thật bị đổi, trang có thể chậm lại mà bài vẫn báo xanh.
  Căn cứ: Hiện chưa có lỗi nào xảy ra với người dùng, chỉ là nguy cơ về sau; không mất dữ liệu và có thể ghi lại như một hạn chế đã biết.
  file: `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): thông điệp đỏ 'policy wraps app.allowed in a correlated sub-select' chỉ được ghim trên một chuỗi pg_policies viết tay, không chạy vòng qua DB**
  Người dùng thấy gì: Một nhánh báo lỗi của bài quét luật quyền mới chỉ được thử trên dữ liệu viết tay. Người dùng không bị ảnh hưởng, chỉ là khả năng bắt lỗi ở nhánh này kém chắc hơn.
  Căn cứ: Hậu quả nhẹ, không mất hay lộ dữ liệu, và lỗi dạng này đã có đường bắt khác nên chấp nhận ghi lại.
  file: `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **The fix that adds the run script to E3's paths was made in one place only: E1, E2, E4, E5, E6, E7 and E8 also run chay.sh but do not list it in their paths (r2)**
  Người dùng thấy gì: Không ảnh hưởng gì tới người dùng cuối. Chỉ là về sau, nếu ai sửa tệp chạy chung của các bài kiểm tra, vài bài có thể bị bỏ qua không chạy lại và lỗi có thể lọt qua một vòng.
  Căn cứ: Hậu quả nhẹ và chỉ có thể xảy ra ở một lần sửa tương lai, không mất hay lộ dữ liệu của ai; bài kiểm tra vẫn chạy lại được khi cần và sửa sau rất rẻ.
  file: `_acceptance/doc-moc-nhac-nhanh-e10-cua/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The fix that lists chay.sh under E3's paths was applied to E3 only. E1, E2, E4, E5, E6, E7 and E8 run the same script but do not list it, so a later edit to their groups would carry them over without a rerun. (r2)**
  Người dùng thấy gì: Không ảnh hưởng gì tới người dùng cuối. Chỉ là về sau một lần sửa tệp chạy chung có thể khiến vài bài kiểm tra không được chạy lại.
  Căn cứ: Hậu quả nhẹ, chỉ ở công cụ kiểm tra nội bộ và chỉ khi có sửa đổi sau này; không đụng dữ liệu người dùng và ghi vào hạn chế đã biết là đủ.
  file: `_acceptance/doc-moc-nhac-nhanh-e10-cua/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Isolation whitelist does not say that migration 063 now sets 65 expressions; comments still point to the older migrations (r1 · tệp đã đổi)**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Chỉ là người đọc bộ kiểm sau này có thể tìm nhầm chỗ khi muốn biết một luật quyền đến từ đâu.
  Căn cứ: Nhẹ: không làm đổi ai xem được gì, không mất hay lộ dữ liệu, chỉ gây khó hiểu cho người bảo trì và có thể ghi chú bổ sung sau với chi phí rất rẻ.
  file: `db/tests/cach-ly.sql`
  severity: low
  Đề xuất: known-limits

- **Gate 1 card no longer matches what was built: says 50 rules on 22 tables and that the Today read stays unchanged (r1 · tệp đã đổi)**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Thẻ duyệt cũ ghi phạm vi hẹp hơn cái đã làm, nên người đối chiếu có thể hiểu sai phạm vi nếu không đọc ghi chú quyết định.
  Căn cứ: Nhẹ: chỉ lệch giữa các hồ sơ, không đổi hành vi hay dữ liệu của người dùng, và đã có quyết định ghi lại việc mở rộng phạm vi nên ghi chú là đủ.
  file: `_acceptance/doc-moc-nhac-nhanh-e10-cua/card-plain.json`
  severity: low
  Đề xuất: known-limits

- **Assert 'chuỗi có mặt' thay cho QUAN HỆ (hình 3): mot-lan đo kế hoạch của một BẢN CHÉP STATUS_EVENTS, không phải câu Hôm nay thật sự gửi (r1 · tệp đã đổi)**
  Người dùng thấy gì: Màn Hôm nay vẫn chạy đúng hiện nay. Rủi ro là về sau ai đó đổi câu đọc thật mà bài kiểm vẫn xanh, nên một lần chậm lại có thể lọt không bị báo.
  Căn cứ: Nhẹ: không có lỗi nào với người dùng hiện tại, chỉ là lưới an toàn cho tương lai hơi lỏng và bài kiểm khác đã che phần lớn rủi ro này.
  file: `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Fixture VIẾT TAY đúng khuôn bên đọc (hình 2): chiều đỏ 'bọc tương quan' của scanRules chỉ thử trên chuỗi pg_policies gõ tay (r1 · tệp đã đổi)**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Bộ kiểm có thể bỏ sót một kiểu viết luật quyền sai nếu chuỗi PostgreSQL in ra khác với chuỗi gõ tay.
  Căn cứ: Nhẹ: không làm lộ hay mất dữ liệu, kiểu hỏng này chỉ xuất hiện nếu ai đó viết luật sai trong tương lai, và các bài quét khác vẫn canh chừng phần lớn.
  file: `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Gate 1 card still shows the scope before Hỏi-2 and before the recount (50 rules on 22 tables, OOS-2 forbids changing Today's read, no AC-7) (r1 · tệp đã đổi)**
  Người dùng thấy gì: Thẻ chủ kho đọc vẫn ghi phạm vi cũ (ít luật hơn, chưa có việc viết lại câu đọc trạng thái của Hôm nay). Người đọc có thể tưởng vòng làm vượt phạm vi, dù chủ kho đã duyệt phần đó.
  Căn cứ: Chỉ làm người đọc hiểu lệch, không ảnh hưởng ai được xem gì hay dữ liệu, và sửa lại thẻ thì rẻ.
  file: `_acceptance/doc-moc-nhac-nhanh-e10-cua/card-plain.json`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/5 lỗi rơi vào file không bộ đo nào phủ (tests/db/cach-ly.db.test.ts, tests/db/gan-can-tra-mot-tin.db.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
