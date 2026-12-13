## Trong hợp đồng

- **The «Còn N câu» badge counts two columns sharing one custom field as one question, but the screen now tints both rows** — `src/modules/imports/ui/column-mapping.tsx:386` · medium · AC: AC-3
  Commit 441415eb tints every blocked row again so that the «Còn N câu» badge matches the tinted rows. That holds for a column refused as a new field, which counts once per column. It does not hold for two columns sent into one custom field (why="same-target" with a custom or newField target). stuckInField puts both columns into `stuck`, and both are drawn as separate tinted rows marked «Chặn». The `asks` count (lines 171-178) adds `stuck.filter(c => c.why === "field-refused")`, which leaves these two out, and then counts the pair once through `new Set(columns.filter(c => c.why === "same-target").map(c => JSON.stringify(c.target))).size`. With two «Ghi chú» columns and a live field «Ghi chú» (case (6) of tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx, and case (9) for a company at 20), the badge reads «Còn 1 câu» while two rows are tinted. This is the same count-versus-tint mismatch that round 1 rejected E7 for. The new e2e check in fitsAndReads (`expect(tinted.length).toBe(n)`, tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts) would fail on this screen. It passes only because no e2e case reaches the shared-field state, so the check gives false assurance for this whole class. Fix one side to match the other: either count each stuck same-target row, or tint and draw one row per shared field. Then add a shared-field case to the e2e count and tint check.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **fitsAndReads lost its doc comment: the /** */ block now documents toScheme**
  Người dùng thấy gì: Người dùng không thấy gì: đây chỉ là chú thích đặt nhầm chỗ trong bài kiểm thử, màn Nạp tệp chạy đúng như cũ.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm người đọc bài kiểm thử hiểu nhầm, sửa sau rất rẻ nhưng không đáng mở việc riêng.
  file: `tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4: assertion âm tính đứng một mình, không có đối chứng dương. Phép đo tương phản của «Chặn» không ghim được rằng huy hiệu thật sự đã được đo**
  Người dùng thấy gì: Chữ «Chặn» trên dòng bị chặn có thể khó đọc hơn mức chuẩn ở chế độ tối mà bài kiểm thử hiện chưa chắc bắt được. Màn vẫn hoạt động và người nạp vẫn xử lý được dòng ấy.
  Căn cứ: Hậu quả nhẹ: chỉ có thể là chữ hơi khó đọc, không mất hay lộ dữ liệu, người dùng vẫn bấm được nút; ghi lại làm hạn chế đã biết là đủ.
  file: `tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **The rule for naming a new custom field from a column header now lives in two places, and the two give different answers (r1)**
  Người dùng thấy gì: Cùng một cột có thể được đề xuất tên khác nhau tùy đường đi, trong vài ca hiếm như tên cột rất dài hoặc từ ba cột trùng tên trở lên.
  Căn cứ: Chỉ lệch ở vài ca hiếm, không mất dữ liệu, và người nạp thấy tên trước khi Áp nên tự xử được; gộp hai chỗ về một là việc dọn mã tách riêng.
  file: `src/modules/imports/mark.ts`
  severity: medium
  Đề xuất: known-limits

- **E6 claims its red side is break pair 8, but pair 8 runs E1, so nothing ever turns E6 red (r1)**
  Người dùng thấy gì: Một bài kiểm được ghi là sẽ đỏ khi hỏng nhưng thực ra không có phép phá nào chứng minh điều đó. Người dùng không thấy gì khác đi.
  Căn cứ: Không ảnh hưởng người dùng cuối; chỉ làm hồ sơ chấm nói quá về độ chắc, sửa lại câu chữ hoặc thêm một phép phá là rẻ.
  file: `_acceptance/ghep-cot-noi-ro-ly-do-chan/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **The E4 red log cited in evals.yaml is not committed at HEAD (r1)**
  Người dùng thấy gì: Nhật ký chứng minh bài kiểm từng đỏ trước khi sửa chưa nằm trong bản đã commit, nên vòng chấm trên bản đó không mở được. Sản phẩm không đổi.
  Căn cứ: Không ảnh hưởng người dùng; chỉ cần commit thêm một tệp khi đóng gói, làm lại rất rẻ.
  file: `_acceptance/ghep-cot-noi-ro-ly-do-chan/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The criteria card puts the commitments of AC-4, AC-5 and AC-7 under "Sẽ KHÔNG làm" (r1)**
  Người dùng thấy gì: Thẻ tiêu chí đưa ba điều sản phẩm sẽ làm vào nhóm «Sẽ KHÔNG làm», có thể làm chủ kho hiểu nhầm khi duyệt.
  Căn cứ: Chỉ gây hiểu nhầm ở tài liệu duyệt, không chạm dữ liệu hay màn người dùng; vẽ lại thẻ là rẻ.
  file: `_acceptance/ghep-cot-noi-ro-ly-do-chan/card-plain.json`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình) + 2 (bản sao bên viết): ca (7) của E1 không ghim «Cột N» và xanh cả trên mã main (r1)**
  Người dùng thấy gì: Một bài kiểm cho cột có tiêu đề trống không thật sự kiểm tên «Cột N», nên nếu tên này đổi đi thì bài vẫn xanh.
  Căn cứ: Ca này hiếm và chỉ tới từ lời gọi tự gửi; không mất dữ liệu, nhưng độ chắc của bài kiểm thấp hơn hồ sơ khai.
  file: `tests/ghep-cot-noi-ro-ly-do-chan.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 (thân lời viết tay theo khuôn bên đọc) + 5 (tuyên mọi nút nhưng sót cột trùng tên): noButtonBlocksAgain không bấm nút nào (r1)**
  Người dùng thấy gì: Bài kiểm nói đã bấm mọi nút trên dòng bị chặn nhưng thực ra chỉ mô phỏng, nên một nút gửi sai tên vẫn có thể lọt mà bài kiểm không đỏ.
  Căn cứ: Chưa thấy lỗi thật ở màn, nhưng nếu có thì người nạp sẽ gặp lại dòng chặn; họ tự thử lại hoặc bỏ cột được, không mất dữ liệu.
  file: `tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 (dữ liệu dựng tay sẵn freeName) + 4 (chỉ so «không chặn»): ca (3) và (8) của E2 không đi qua nameFreely (r1)**
  Người dùng thấy gì: Bài kiểm ca bấm «Không phải» dùng tên dựng sẵn thay vì tên máy tự đặt, nên chưa chứng minh được cột thật sự được giữ đúng tên.
  Căn cứ: Rủi ro là một lỗi đặt tên lọt qua mà không báo, nhưng người nạp thấy tên ở nhóm giữ trước khi Áp nên tự sửa được.
  file: `tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (hứa «so từng cột» nhưng chỉ so một): ca (10) của E2 chỉ so tên của một cột «Lưu ý» (r1)**
  Người dùng thấy gì: Khi tệp có nhiều cột «Lưu ý», bài kiểm chỉ đối chiếu tên của một cột, nên lệch tên ở hai cột còn lại có thể không bị bắt.
  Căn cứ: Chưa có lỗi thật được chỉ ra; nếu có thì sai tên trường nhìn thấy được trước khi Áp, và bổ sung phép so cho các cột còn lại là rẻ.
  file: `tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (hứa «cả hai cột» nhưng chỉ chấm một): ca (12) và (14) của E1 chỉ chấm cột `at` (r1)**
  Người dùng thấy gì: Khi hai cột cùng vào một trường đang dùng, bài kiểm chỉ xác nhận một cột bị chặn, nên có thể sót trường hợp cột kia không hiện đúng lý do hay nút.
  Căn cứ: Chưa thấy lỗi thật; nếu có, người nạp thấy một dòng thiếu nút hoặc lý do ở một cột nhưng vẫn không ghi sai dữ liệu.
  file: `tests/ghep-cot-noi-ro-ly-do-chan.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (quan hệ với bảng của sàn bị so trên bối cảnh rỗng): checkFieldDraft trong phép đo 3, 4, 5 cột «Lưu ý» (r1)**
  Người dùng thấy gì: Bài kiểm kiểm tên trường riêng trong một sàn trống, nên chưa chứng minh được tên máy đặt không trùng nhãn trường chuẩn của sàn thật.
  Căn cứ: Hậu quả nhẹ: nếu trùng, máy chủ từ chối và màn hiện dòng chặn có lối đi tiếp; người nạp tự xử được, không mất dữ liệu.
  file: `tests/ghep-cot-noi-ro-ly-do-chan.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
