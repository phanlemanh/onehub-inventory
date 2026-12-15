## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Comment on the number-reading rule still calls «½» a sign that is dropped**
  Người dùng thấy gì: Người dùng không thấy gì khác: việc che số tài khoản vẫn chạy đúng. Chỉ là một dòng ghi chú cho người sửa mã về sau còn nói sai về ký tự «½».
  Căn cứ: Không ảnh hưởng người dùng, không mất hay lộ dữ liệu, và sửa một dòng ghi chú rất rẻ khi có dịp.
  file: `src/modules/imports/redact.ts`
  severity: low
  Đề xuất: known-limits

- **The 536-line numeral table has no committed generator, only a written recipe**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng hiện nay. Về sau, khi chuẩn Unicode đổi, người bảo trì có thể khó dựng lại đúng bảng ký tự số dùng để che số tài khoản.
  Căn cứ: Chỉ là rủi ro bảo trì về sau, không mất hay lộ dữ liệu hôm nay, và bài kiểm tra đếm sẽ báo khi bảng lệch.
  file: `src/modules/imports/unicode-numerals.ts`
  severity: low
  Đề xuất: known-limits

- **The test's value oracle reads the same table as the code under test, despite its comment**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng: số tài khoản vẫn được che. Chỉ là một bài kiểm tra tự đối chiếu với bảng của chính nó nên khó bắt lỗi giá trị bị đổi chỗ.
  Căn cứ: Không gây lộ dữ liệu, chỉ làm bài kiểm tra yếu hơn lời mô tả của nó, và sửa sau không tốn kém.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (fixture/oracle not independent of the reader): the expected numeral values are read from the rule's own table**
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
