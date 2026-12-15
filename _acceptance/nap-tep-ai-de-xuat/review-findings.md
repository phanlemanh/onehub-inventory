# Review findings: nap-tep-ai-de-xuat (vòng 7)

## Trong hợp đồng

- **Opening step 2 while a second file is still being read draws the first file's guesses on the second file, and the second file is never asked** — `src/modules/imports/ui/import-wizard.tsx:252` · medium · AC: AC-1
  onFile() runs forgetGuess() and sets guessAsked.current = false BEFORE `await readTable(file, ...)`, but it leaves the old file's `table` and `marked` in state until the read ends. The «Tiếp» button is disabled while busy, but the stepper is not: `onValueChange={(s) => table && s < 5 && setStep(s)}` checks only `table`.  Sequence: 1. File A has been read and its guesses shown. The person goes back to step 1. 2. They choose file B, and while it is still being read they press the step 2 tab. 3. The effect at line 176 sees step === 2, A's marked and table, and guessAsked === false. It posts file A to /suggest again and sets guessAsked to true. 4. File B finishes reading. onFile calls setTable(B) without another forgetGuess(), so guessFor still equals `mine`. A's answer passes the `mine !== guessFor.current` check and is drawn on B's columns by index. 5. guessAsked is already true, so B is never sent.  Reproduced with a probe test in a scratch copy of HEAD, using the real ImportWizard, the fetch stub of tests/nap-tep-ai-man.test.tsx, and a File whose read is held by a promise. After file B (Mã căn|Giá chào|Sổ|Hướng BC|Ghi|Phí) landed, /suggest had been called twice, both times with file A's headers (Mã căn|Giá chào|Hướng BC|Phí QL|Sổ|Ghi chú), and never with B's. Three «Máy đoán» marks stood on the wrong columns of B: «Hướng BC» was guessed as the custom field «Phí quản lý» · Số, «Sổ» as «Hướng», and «Ghi» as «Pháp lý».  Effect: the person sees wrong suggestions with believable reasons, and one press turns one into a real column choice. No error is shown. This breaks AC-1 (one call per file, no suggestion shown on the columns of another table). The window is the read time of the second file, so it is widest with a large .xlsx. The existing test «an answer for the first file that comes after a second file was chosen…» covers only a late answer, not this order.  Possible fix: clear `table` and `marked` at the start of onFile, or call forgetGuess() and reset guessAsked again just before setTable(tab).
- **Hình dạng 4 (assertion âm tính một mình): ca (4) của E3 tìm dải báo ở sai chỗ và sai role, nên dải báo hiện khi AI hỏng mà bài vẫn xanh** — `tests/nap-tep-ai-man.test.tsx:250` · high · AC: AC-5
  AC-5 hứa khi cửa đề xuất hỏng thì màn «không hiện dấu, dải báo... hay cảnh báo nào». Dòng 250 chỉ đếm `step.querySelectorAll('[role="alert"]')` bằng 0, với `step` là khung [data-slot=ghep-cot-chuan]. Dải báo thật của wizard (src/modules/imports/ui/import-wizard.tsx, khối `banner ? <FramePanel role="status" data-state="banner-...">`) nằm NGOÀI khung ấy và mang role="status". Bộ chọn này vì vậy không bao giờ thấy được nó, và không có đối chứng dương nào cho thấy nó bắt được một dải báo.  Đã thử trên bản sao: đổi nhánh lỗi của /suggest thành `if (r.status !== 200) return setBanner("failed")`. Cả 14/14 ca của tests/nap-tep-ai-man.test.tsx vẫn xanh, kể cả (4) và (10). Ca «cua loi» ở tests/e2e-db/nap-tep-ai.spec.ts dòng 228 cũng chỉ tìm role alert (đọc mã, chưa chạy phá), nên không bù được lỗ này. Cần khẳng định trên cả document rằng không có [data-state^="banner-"], kèm một ca đối chứng có dải báo (ví dụ /preview trả 500).
- **Hình dạng 4 (assertion âm tính xanh vì lý do khác): ca «an index that was not asked» không đo rào chỉ số; bỏ hẳn rào ấy thì bài vẫn xanh** — `tests/nap-tep-ai-de-xuat.test.ts:572` · high · AC: AC-4
  Ca này dùng index 9, một cột không có trong `columns`, cùng trường 'Listing.floor'. Trong guardSuggestions, đề xuất ấy bị bỏ bởi `!column` dù không có kiểm tra `askedAt.has(r.index)`. AC-4 hứa bỏ đề xuất khi «chỉ số không thuộc cột đã gửi». Ca cần có là một cột CÓ THẬT nhưng không được gửi, ví dụ index 0 «Giá» do từ điển giữ, kèm một trường hợp lệ.  Đã thử trên bản sao: xoá `!askedAt.has(r.index) ||` khỏi src/modules/imports/suggest.ts. Cả 1047/1047 ca của E1 vẫn xanh; chạy cùng tests/nap-tep-ai-ro-ri, -mot-cua và -man thì 1067/1067 xanh. E4 (b) cũng không bù: lời gọi thứ ba để khách giả trả cả cột 4 đã bỏ, nhưng bài chỉ đọc `fake.asked`, không đọc `suggestions` trả về. Bản phá «no guard» trong do-truoc-khi-sua.txt gỡ toàn bộ rào một lượt, nên không lộ việc rào này không có ca riêng.
- **Hình dạng 2 (bài tự dựng vật rồi tự khẳng định): lời hứa «lời gọi chỉ có khoá columns» được kiểm trên object do chính bài viết ra, không phải trên lời gọi suggestFrom gửi đi** — `tests/nap-tep-ai-de-xuat.test.ts:458` · high · AC: AC-2
  Dòng 458: `expect(JSON.stringify({ columns: [c] }).startsWith('{"columns":')).toBe(true)`. Bài tự bọc `{ columns: [c] }` rồi kiểm rằng chuỗi bắt đầu bằng «columns», nên khẳng định này luôn đúng với mọi mã sản phẩm. Các ca «model call» cũng truyền `request` viết tay vào askColumnMeaning. Nơi thật dựng phong bì là `askColumnMeaning({ columns: asked }, ...)` trong suggestFrom, và E1 không gọi hàm đó. AC-2 và expected của E1 hứa «lời gọi chỉ có khoá `columns`», tức là không có gì khác của tệp rời máy.  Đã thử trên bản sao: cho suggestFrom gửi `{ columns: asked, extra: rows }`, tức toàn bộ dòng CHƯA CHE. Cả 1047/1047 ca của E1 xanh; chạy cùng ro-ri, mot-cua và man thì 1067/1067 xanh. Khách giả của E4 chỉ lấy `body.columns.map(c => c.index)` nên cũng không thấy khoá thừa (đọc mã, chưa chạy Postgres). Cùng ca này, `candidates` chỉ được kiểm tên khoá: thay giá trị bằng mảng rỗng thì E1 vẫn xanh. Cần bắt nội dung lời gọi thật qua suggestFrom với khách giả rồi so Object.keys và giá trị.
- **Hình dạng 3 (assert chuỗi có mặt trong khi lời hứa là chuỗi gốc đã mất): ma trận che tên và thư vẫn xanh khi tên hoặc thư chỉ được che một phần** — `tests/nap-tep-ai-de-xuat.test.ts:66` · medium · AC: AC-2
  Vòng `for (const [what, raw, mark] of masked)` chỉ có `expect(out).toContain(mark)`, cộng một vòng kiểm các dãy từ 3 chữ số. Với các ca tên và thư, vế «không còn chuỗi gốc» trong expected của E1 không được đo, vì raw không có dãy số nào.  Đã thử trên bản sao: (a) đổi `(?:\\s+${WORD}){0,2}` thành `{0,0}` trong AFTER_HONORIFIC, nên «chị Thử Nghiệm» thành «chị [Tên] Nghiệm», lộ nửa tên: E1 và E2 vẫn xanh 1050/1050. (b) Đổi EMAIL để chỉ khớp từ dấu @, nên «[ten]@vi-du.test» thành «[ten][email]», lộ phần trước @: E1 vẫn xanh 1047/1047.  Finding này đã có trong sổ từ vòng 1 (đề xuất known-limits). Tệp đã đổi qua các vòng sau nhưng khẳng định vẫn như cũ, và evals.yaml vừa trình lại ở Cổng 1 vẫn ghi «không còn chuỗi gốc». Cách đóng: so bằng `toBe` với toàn bộ chuỗi mong đợi, như các ma trận số phía dưới đã làm.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E1, E2 and E3 do not declare the source files they measure (unicode-numerals.ts, suggestion.ts), so stale green evidence can be carried forward**
  Người dùng thấy gì: Sau này nếu chỉ bảng ký tự số bị đổi, bằng chứng cũ về việc che dữ liệu người có thể được tính là còn xanh mà không chạy lại. Vòng này chưa ảnh hưởng người dùng.
  Căn cứ: Chưa có hậu quả cho người dùng hôm nay, chỉ là rủi ro cho lần sửa sau; ghi lại để lần đổi bảng ký tự số nhớ chạy lại, sửa rẻ khi đó.
  file: `_acceptance/nap-tep-ai-de-xuat/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Comment on the number-reading rule still calls «½» a sign that is dropped (r6)**
  Người dùng thấy gì: Người dùng không thấy gì khác: việc che số tài khoản vẫn chạy đúng. Chỉ là một dòng ghi chú cho người sửa mã về sau còn nói sai về ký tự «½».
  Căn cứ: Không ảnh hưởng người dùng, không mất hay lộ dữ liệu, và sửa một dòng ghi chú rất rẻ khi có dịp.
  file: `src/modules/imports/redact.ts`
  severity: low
  Đề xuất: known-limits

- **The 536-line numeral table has no committed generator, only a written recipe (r6 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng hiện nay. Về sau, khi chuẩn Unicode đổi, người bảo trì có thể khó dựng lại đúng bảng ký tự số dùng để che số tài khoản.
  Căn cứ: Chỉ là rủi ro bảo trì về sau, không mất hay lộ dữ liệu hôm nay, và bài kiểm tra đếm sẽ báo khi bảng lệch.
  file: `src/modules/imports/unicode-numerals.ts`
  severity: low
  Đề xuất: known-limits

- **The test's value oracle reads the same table as the code under test, despite its comment (r6 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng: số tài khoản vẫn được che. Chỉ là một bài kiểm tra tự đối chiếu với bảng của chính nó nên khó bắt lỗi giá trị bị đổi chỗ.
  Căn cứ: Không gây lộ dữ liệu, chỉ làm bài kiểm tra yếu hơn lời mô tả của nó, và sửa sau không tốn kém.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (fixture/oracle not independent of the reader): the expected numeral values are read from the rule's own table (r6 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy khác biệt và không có dữ liệu người nào bị lộ. Chỉ có phần khẳng định «đọc đúng giá trị số» chưa được kiểm bằng nguồn độc lập.
  Căn cứ: Hậu quả nhẹ: không mất hay lộ dữ liệu, chỉ là độ tin cậy của bài kiểm tra, và có thể bổ sung vài giá trị ghim tay về sau.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: low
  Đề xuất: known-limits

- **The generated test draws only the circled digits that NFKC already maps, so it cannot see the forms the rule misses (r5 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra tự động chỉ thử một phần các kiểu chữ số lạ, nên có thể báo xanh dù còn kiểu số điện thoại lọt ra ngoài. Người dùng không thấy gì trực tiếp, nhưng rủi ro lộ số bị che giấu khỏi phép đo.
  Căn cứ: Lỗi này nằm ở bài kiểm tra chứ không làm lộ thêm dữ liệu so với lỗi che số đã nêu riêng; nếu lỗi che số được sửa thì phần còn lại chỉ là độ tin cậy của phép đo và có thể ghi nhận.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: tuyên quét LỚP «mọi ký tự có giá trị chữ số 0–9 theo Unicode» nhưng bảng dạng chữ số là danh sách điểm viết tay, nên ❶ và ➊ vẫn lọt mà bài sinh không thấy (r5 · tệp đã đổi)**
  Người dùng thấy gì: Phép kiểm tra tự động tuyên bố phủ mọi kiểu chữ số nhưng thực tế chỉ thử một số kiểu, nên xanh giả. Người dùng không thấy ngay, nhưng một số điện thoại viết bằng kiểu số lạ có thể bị gửi đi mà không ai phát hiện.
  Căn cứ: Hậu quả trực tiếp với dữ liệu đã được tính ở lỗi che số; phần này chỉ làm phép đo kém tin cậy, người ký có thể chấp nhận và ghi lại, sửa sau rẻ hơn.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: high
  Đề xuất: known-limits

- **Negative-only assertion (shape 4): the new mixed-gap matrix and the generated sweep check only that no digit is left, with no mark check and no pinned 'leaked: <form>' message (r4 · tệp đã đổi)**
  Người dùng thấy gì: The masking checks for phone numbers are looser than they could be. If a later change wrote the wrong mark or deleted the text around a number, these checks would still pass. Users see nothing wrong today.
  Căn cứ: There is no effect on users now and no data is lost or exposed; the gap only makes a future mistake harder to catch, and the checks can be tightened cheaply later.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình dạng 4): ma trận quét lớp separator chỉ assert not.toMatch(/\d/), không có đối chứng dương cho cái GAP vừa nới (r3 · tệp đã đổi)**
  Người dùng thấy gì: Khoảng giá hoặc khoảng ngày trong ô có thể bị che nhầm thành số tài khoản trước khi gửi cho máy đoán, nên máy có ít thông tin hơn để đoán cột. Dữ liệu người dùng không bị lộ và không bị sửa.
  Căn cứ: Hậu quả nhẹ: chỉ làm máy đoán kém chính xác hơn ở vài cột, không lộ dữ liệu, và người dùng vẫn tự chọn được nghĩa của cột.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình dạng 5): luật nhận tới 3 dấu giữa hai nhóm số, ma trận chỉ dựng mỗi khe một dấu (r3 · tệp đã đổi)**
  Người dùng thấy gì: Bộ kiểm tra chưa thử hết các kiểu dấu ngăn nhiều ký tự liên tiếp giữa các nhóm số. Người dùng không thấy khác biệt, nhưng một lỗi che số điện thoại có thể lọt qua mà không bị phát hiện.
  Căn cứ: Hậu quả gián tiếp, không ảnh hưởng người dùng ngay; chi phí bổ sung ca kiểm tra thấp và có thể làm sau, nhất là khi lỗi che số điện thoại đã được xử lý riêng.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: low
  Đề xuất: known-limits

- **Phone length limits in digitRunMark are bare numbers while the account limits next to them are named constants (r2)**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào: số điện thoại vẫn được che đúng. Chỉ là mã khó sửa hơn về sau nếu ai đó đổi độ dài số.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ là chuyện gọn mã; sửa không cấp bách nên ghi nhận và bỏ qua.
  file: `src/modules/imports/redact.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 5: the test claims to sweep a whole class but only checks single cases. The matrix copies the regex's own separators, so unlisted separators still leak an account number in clear (r2 · tệp đã đổi)**
  Người dùng thấy gì: Số tài khoản viết ngăn bằng dấu gạch ngang dài, chấm giữa, gạch đứng hoặc dấu phẩy kèm cách vẫn có thể được gửi nguyên cho AI. Trường hợp này hiếm trong tệp thật nhưng là dữ liệu người rời máy.
  Căn cứ: Hậu quả là lộ số tài khoản nếu tệp viết theo kiểu lạ, không tự thu hồi được sau khi gửi; sửa khá rẻ nên người quyết định có thể muốn mở việc riêng.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: high
  Đề xuất: known-limits

- **Shape 5 (with shape 3): the test checks that rows keep their place only on the tie row, while the claim and the code change cover every row that waits on a person (r2)**
  Người dùng thấy gì: Khi đề xuất của máy về, các dòng phía dưới có thể nhảy chỗ mà bài thử tự động không phát hiện; người chấm phải nhìn bằng mắt.
  Căn cứ: Chỉ là khoảng trống kiểm thử về cảm giác dùng, không mất hay lộ dữ liệu, người dùng không bị hại; ghi nhận giới hạn là đủ.
  file: `tests/e2e-db/nap-tep-ai.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **src/ai redefines the five custom field kinds instead of having them passed in (r1)**
  Người dùng thấy gì: Nếu sau này thêm kiểu trường riêng thứ sáu, máy đoán sẽ chưa biết đề xuất kiểu đó cho tới khi ai đó sửa thêm một chỗ nữa. Hiện nay người dùng không thấy khác biệt nào.
  Căn cứ: Nhẹ: chỉ xảy ra khi có kiểu trường mới, không mất hay lộ dữ liệu, và kiểu cũ vẫn chạy đúng.
  file: `src/ai/column-meaning.ts`
  severity: low
  Đề xuất: known-limits

- **The product system prompt for Claude is written in Vietnamese, against the repo's language rule for AI instructions (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác: câu lý do vẫn hiện bằng tiếng Việt như đã hứa. Chỉ là quy ước viết hướng dẫn cho AI của kho chưa được theo.
  Căn cứ: Không ảnh hưởng người dùng, không mất dữ liệu, chỉ là quy ước nội bộ; sửa được bất cứ lúc nào mà không để lại hậu quả.
  file: `src/ai/column-meaning.ts`
  severity: low
  Đề xuất: wont-fix

- **The account-number mask also hides VND prices and date-times, so the model sees price columns as account numbers (r1)**
  Người dùng thấy gì: Cột giá hoặc ngày giờ viết bằng số liền mà ba tầng chưa chắc có thể bị máy đoán nhầm là số tài khoản, nên đề xuất cho những cột này sai hoặc trống. Người dùng chỉ thấy máy không đề xuất gì và vẫn tự chọn được.
  Căn cứ: Vừa: làm giảm ích lợi của máy đoán đúng ở cột giá, nhưng không lộ dữ liệu, không ghi gì khi chưa bấm, và người dùng tự ghép cột được; sửa cần đổi luật che đã ký nên nên làm thành việc riêng.
  file: `src/modules/imports/redact.ts`
  severity: medium
  Đề xuất: new-contract

- **A bug in the guard returns a 500 that the screen drops silently, with only the error name in the log (r1)**
  Người dùng thấy gì: Nếu phần kiểm tra đề xuất của máy chủ có lỗi lập trình, màn sẽ lặng lẽ không hiện đề xuất nào và người vận hành khó biết vì sao. Người dùng vẫn đi hết các bước bằng kết quả của ba tầng.
  Căn cứ: Nhẹ với người dùng vì màn vẫn chạy và không mất dữ liệu; chỉ khó chẩn đoán cho người vận hành, và chỉ xảy ra khi có lỗi mã hiếm.
  file: `src/modules/imports/imports-http.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 3: the masking matrix checks that the mark is present, but the promise is that the original text is gone (r1 · tệp đã đổi)**
  Người dùng thấy gì: Bài kiểm tra che tên và thư điện tử có thể bỏ sót trường hợp chỉ che được một phần, nên một lần sửa sau này có thể làm lộ nửa tên mà bài kiểm tra vẫn xanh.
  Căn cứ: Vừa: không ảnh hưởng người dùng hôm nay, nhưng là lưới an toàn yếu cho dữ liệu người; bổ sung rẻ và tự làm được sau.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: the E1 red check has no pinned message ('leaked: <dạng>', 'unchecked suggestion') and no red run in the log (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa có bằng chứng đã thử tắt phần che dữ liệu hay phần kiểm tra để xem bài kiểm tra có đỏ thật không. Người dùng không thấy gì, nhưng độ tin cậy của lưới an toàn chưa được đo.
  Căn cứ: Vừa: không ảnh hưởng người dùng hôm nay, chỉ là chưa chứng minh được bài kiểm tra bắt lỗi; làm bù sau không tốn nhiều.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: the no-key test asserts only that nothing happened, with no check that this input would cause a call (r1)**
  Người dùng thấy gì: Bài kiểm tra trường hợp thiếu khoá có thể xanh mà không thử đúng nhánh thiếu khoá. Người dùng không bị ảnh hưởng.
  Căn cứ: Nhẹ: chỉ là bài kiểm tra chưa chặt, hành vi thật không sai và không có dữ liệu bị đụng tới.
  file: `tests/nap-tep-ai-mot-cua.test.ts`
  severity: low
  Đề xuất: wont-fix

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
