## Trong hợp đồng

- **«Còn N câu» now counts the blocked rows a missing unit code column causes, contradicting the repo's existing question-count rule** — `src/modules/imports/ui/column-mapping.tsx:174` · medium · AC: AC-8
  asksAt(t) treats any standard row whose column has mark === "block" as a question. When the file has no unit code column, mark.ts (lines 507-510) sets mark "block" / why "no-unit-column" on EVERY column not already blocked, and keeps each column's standard target. So every shown standard row that has a column (price is always shown, plus tower, area and so on) now adds 1 to `asks`, on top of the unitCode row. Example: headers ["Toà","Giá chào"] (tests/nhap-excel-ghep-cot.test.ts:115) used to show «Còn 1 câu» and now shows «Còn 3 câu». One answer (picking the unit code column) then drops it to 0. Before this commit those rows were already tinted, but the old count added only `unitBlocked ? 1 : 0` for this case. This breaks the rule the repo already states in tests/nhap-tep-ghep-cot-dap-an.test.ts:109-112: "A missing unit code column is one question of its own (the «Mã căn» row), on top of the blocked columns it causes". That measure deliberately leaves out `why === "no-unit-column"`. The question count is now defined two different ways (AGENTS.md: every business rule lives in one place). It also breaks the pattern held by tests/nhap-tep-ghep-cot-man.test.tsx:153 that answering one question lowers N by one. The comment on asksAt names only ties, a missing unit code and two columns sharing a field. It does not mention the no-unit-column cascade, and no test covers the no-unit case in the new count (cases 11 and 12 only cover same-target). Fix direction: exclude `current.why === "no-unit-column"` from the per-row ask (or from the tint and the count together, so N still equals the tinted rows), and add a case with no unit code column.
- **«Còn N câu» counts the one missing-unit-code question once for every mapped standard field when the file has no unit-code column** — `src/modules/imports/ui/column-mapping.tsx:174` · medium · AC: AC-8
  This is a regression in this round's fix (7825b5c8). When a file has no column mapped to the unit code, the matcher in mark.ts (lines 508-510) marks every column `block` with why `no-unit-column`, except owner columns and columns already blocked. That includes the price column and any other column the dictionary mapped to a standard field. The new `asksAt(t)` treats `columns.find((c) => isStandard(c, t))?.mark === "block"` as a question of its own, so every one of those rows now adds 1 to `asks`. Each such row shows the same text from `howOf`, M.why["no-unit-column"] = «Tệp chưa có cột mã căn — chọn cột», which is the unit-code row's question again. Picking the unit-code column clears all of them at once, and the price row cannot be answered on its own: moving price to «Tệp không có» makes it a custom field that is still blocked. Example: a file with no unit-code column but with price, area and direction columns the dictionary maps. Before the fix the badge read «Còn 1 câu» (`unitBlocked ? 1 : 0`). Now it reads «Còn 4 câu» (unit row + price + area + direction), although the person has one thing to do. The count now matches the tinted rows, but it does so by counting a consequence as separate questions. The new tests do not cover this case: (11) has a unit column, and (12) is same-target with a unit column. Note: grading rule 0056 asks for a whole-class sweep of the count-vs-tint shape, and this is the other instance of that class. Either count no-unit-column blocks once (not tint those rows as waiting, or leave them out of `asksAt` when `current.why === "no-unit-column"`), or show them as consequences instead of questions.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 5: bài tuyên quét cả LỚP «Còn N câu = số hàng tô» nhưng chỉ có hai điểm-case, không có ma trận toàn phần viết trước**
  Người dùng thấy gì: Một vài loại dòng chờ người xử lý (dòng hoà, dòng chủ nhà, cột chưa rõ) chưa có bài kiểm riêng bảo đảm số «Còn N câu» khớp số dòng được tô. Nếu sau này có chỗ lệch, người dùng có thể thấy số câu không khớp với các dòng đang chờ.
  Căn cứ: Không làm mất dữ liệu và người dùng nhìn thấy ngay nếu số lệch; bổ sung bài kiểm sau này rẻ và không cần sửa hành vi hiện tại.
  file: `tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **fitsAndReads lost its doc comment: the /** */ block now documents toScheme (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì: đây chỉ là chú thích đặt nhầm chỗ trong bài kiểm thử, màn Nạp tệp chạy đúng như cũ.
  Căn cứ: Không ảnh hưởng người dùng và không mất dữ liệu; chỉ làm người đọc bài kiểm thử hiểu nhầm, sửa sau rất rẻ nhưng không đáng mở việc riêng.
  file: `tests/e2e-db/ghep-cot-noi-ro-ly-do-chan.spec.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4: assertion âm tính đứng một mình, không có đối chứng dương. Phép đo tương phản của «Chặn» không ghim được rằng huy hiệu thật sự đã được đo (r2 · tệp đã đổi)**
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

- **Hình dạng 2 (thân lời viết tay theo khuôn bên đọc) + 5 (tuyên mọi nút nhưng sót cột trùng tên): noButtonBlocksAgain không bấm nút nào (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm nói đã bấm mọi nút trên dòng bị chặn nhưng thực ra chỉ mô phỏng, nên một nút gửi sai tên vẫn có thể lọt mà bài kiểm không đỏ.
  Căn cứ: Chưa thấy lỗi thật ở màn, nhưng nếu có thì người nạp sẽ gặp lại dòng chặn; họ tự thử lại hoặc bỏ cột được, không mất dữ liệu.
  file: `tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 (dữ liệu dựng tay sẵn freeName) + 4 (chỉ so «không chặn»): ca (3) và (8) của E2 không đi qua nameFreely (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm ca bấm «Không phải» dùng tên dựng sẵn thay vì tên máy tự đặt, nên chưa chứng minh được cột thật sự được giữ đúng tên.
  Căn cứ: Rủi ro là một lỗi đặt tên lọt qua mà không báo, nhưng người nạp thấy tên ở nhóm giữ trước khi Áp nên tự sửa được.
  file: `tests/ghep-cot-noi-ro-ly-do-chan-man.test.tsx`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 5 (hứa «so từng cột» nhưng chỉ so một): ca (10) của E2 chỉ so tên của một cột «Lưu ý» (r1 · tệp đã đổi)**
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
