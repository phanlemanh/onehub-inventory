## Trong hợp đồng

- **Some digit forms that the declared threat model covers are still not masked, and a phone mixing them with 0-9 leaks its ASCII digits** — `src/modules/imports/redact.ts:84` · high · AC: AC-2
  asAsciiDigit turns a \p{N} character into an ASCII digit only when NFKC gives a single 0-9 or the character is \p{Nd}. Many characters whose Unicode numeric value is a single digit have no single-digit NFKC form and are \p{No}, not \p{Nd}. These are: dingbat circled and negative circled digits (❶-❾ U+2776, ➀-➈ U+2780, ➊-➒ U+278A), double-circled digits (⓵-⓽ U+24F5), negative circled zero (⓿ U+24FF), parenthesized digits (⑴ U+2474) and digit-full-stop forms (⒈ U+2488). Each of them comes back unchanged. Section 4 of the design doc, «Mô hình đe doạ của luật che số», puts «mọi ký tự có giá trị một chữ số 0–9 theo Unicode … chữ số trong vòng tròn» in scope, so these cases are in-contract leaks, not owner questions. I checked them with a probe run against redactCell. «⓿❾⓿⓿⓿⓿⓿⓿❶❷», «STK ➊➋➌➍➎➏➐➑➒» and «STK ⑴⑵⑶⑷⑸⑹⑺⑻⑼» come out exactly as they went in. «0900 ❶❷❸ 0012» also comes out unchanged, which is worse. DIGIT_RUN treats ❶❷❸ as separators (NOT_LETTER_OR_DIGIT), so only 8 ASCII digits are counted. That is below the 9-digit phone minimum and below the account minimum, so the ASCII groups 0900 and 0012 of a 10-digit phone are sent to the LLM in clear. This is the fifth round in a row of the same leak class (a number escaping the mask). It is personal data, so under ADR-0056 it blocks the round. A whole-class fix is needed rather than another listed form. Either map every \p{N} character with a single-digit numeric value (for example from a table of the No ranges 2460-24FF, 2776-2793 and 1F100-1F10A), or decide that an unconverted \p{N} character counts as a digit when DIGIT_RUN measures a number.
- **Some characters that count as a digit 0-9 in Unicode still get through the masking rule, although the threat model says they are covered** — `src/modules/imports/redact.ts:85` · high · AC: AC-2
  The redaction rule's threat model is written in two places: the comment at redact.ts:77-80 and design doc §4 (docs/superpowers/specs/2026-12-14-nap-tep-ai-de-xuat-design.md). It promises to mask every character whose Unicode value is a single digit 0-9, circled digits included. The fix only finds them through `asAsciiDigit`, which tries two checks: NFKC turns the character into one ASCII digit, or the character is `\p{Nd}`. Many `\p{No}` characters with Numeric_Value 0-9 pass neither check, so `asAsciiDigit` returns them unchanged. DIGIT_RUN never sees them and the whole number goes to the column-guess model as written. Reproduced on HEAD a6ce6d497 with a temporary vitest file, deleted afterwards: - `redactCell("⓿❾⓿⓿⓿⓿⓿⓿❶❷")` returns `"⓿❾⓿⓿⓿⓿⓿⓿❶❷"` (a phone 0900000012, not masked). - `"➊➋➌➍➎➏➐➑➒"` comes back unchanged. - `"⓵⓶⓷⓸⓹⓺⓻⓼⓽"` comes back unchanged. - `"⑴⑵⑶⑷⑸⑹⑺⑻⑼"` (NFKC gives "(1)", not one digit) comes back unchanged. - `"⒈⒉⒊…"` and `"🄁🄂🄃…"` come back unchanged. Affected ranges: U+2776–277F (❶–❿ dingbat negative circled), U+2780–2789 (➀ sans-serif circled), U+278A–2793 (➊ negative sans-serif circled), U+24F5–24FE (⓵ double circled), U+24FF (⓿), U+2474–247C (⑴ parenthesized), U+2488–2490 (⒈ digit with full stop), U+1F100–1F10A (🄀 digit with comma). By design doc §4 these are in scope, so this is a leak to fix and not a question for the owner: personal data, the same leak class for the fifth round in a row (AC-2, SP invariant 3). The generated test in tests/nap-tep-ai-de-xuat.test.ts does not catch it because its `CIRCLED` form uses only ⓪–⑨ (U+24EA, U+2460–2468), which NFKC already maps to ASCII digits. Fix: map the `\p{No}` single-digit ranges with an explicit table, or narrow the threat-model wording to what the code really reads. Then add these forms to `forms` in the generated test.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The generated test draws only the circled digits that NFKC already maps, so it cannot see the forms the rule misses**
  Người dùng thấy gì: Bài kiểm tra tự động chỉ thử một phần các kiểu chữ số lạ, nên có thể báo xanh dù còn kiểu số điện thoại lọt ra ngoài. Người dùng không thấy gì trực tiếp, nhưng rủi ro lộ số bị che giấu khỏi phép đo.
  Căn cứ: Lỗi này nằm ở bài kiểm tra chứ không làm lộ thêm dữ liệu so với lỗi che số đã nêu riêng; nếu lỗi che số được sửa thì phần còn lại chỉ là độ tin cậy của phép đo và có thể ghi nhận.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: tuyên quét LỚP «mọi ký tự có giá trị chữ số 0–9 theo Unicode» nhưng bảng dạng chữ số là danh sách điểm viết tay, nên ❶ và ➊ vẫn lọt mà bài sinh không thấy**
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

- **Phone length limits in digitRunMark are bare numbers while the account limits next to them are named constants (r2 · tệp đã đổi)**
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

- **The account-number mask also hides VND prices and date-times, so the model sees price columns as account numbers (r1 · tệp đã đổi)**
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

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
