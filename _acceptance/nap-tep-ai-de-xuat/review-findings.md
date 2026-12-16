# Review findings: nap-tep-ai-de-xuat (round 12)

## Trong hợp đồng

- **A suggested single choice can carry an option longer than 40 characters, which the import's own request schema refuses, so pressing «Đúng» breaks every later preview and the apply** — `src/modules/imports/suggest.ts:202` · high · AC: AC-4
  Since 4f5b4e4a1, `fromFile` fills `options` with every distinct value of the column. It checks only the count (OPTION_LIMIT) and the redaction marks, never the length of a value. The boundary schema that receives the pressed choice is stricter: `src/modules/imports/imports-http.ts:89` has `options: z.array(z.string().max(40)).max(30)`, while a cell may hold up to 2000 characters (`Cell`). `checkFieldDraft` has no length rule for options either, so nothing catches the mismatch.  Reproduced at HEAD with a throwaway test outside the repository, using the real `matchColumns`, `suggestFrom`, `targetOf` and `createImportsHandlers` with a fake client. The column «Loại view» had 42 rows and 3 distinct values. With «nhìn ra hồ» (10 characters), the request carrying the pressed choice passes the schema. With «nhìn ra hồ trung tâm và công viên phía đông nam» (47 characters), the suggestion is still returned, and the request carrying `targetOf(meaning)` answers 400 `bad-request`. The request was sent to the suggest handler, which parses the same PREVIEW schema as `/imports/preview`; OPEN and BATCH share the same `ChoicesSchema`.  Effect, read from `import-wizard.tsx` and `column-mapping.tsx` (not run in a browser): `choose` stores the choice before the preview is read. The screen then shows «Chưa ghi được — lỗi máy chủ.», and «Thử lại» resends the same choice and fails again. The guess disappears because the column now has a choice, and nothing names the column at fault. The person gets out only by choosing another target for that column or reloading the file.  Without the press, the same column works: the three tiers' own single choice with the same long value is computed on the server and never goes through this schema. So accepting the suggestion makes a working import fail. Before this commit the options were the model's list, built from masked examples cut at 60 characters, so long free text reached the model only as «[chữ]»; the change makes the case reachable from ordinary description columns. `tests/nap-tep-ai-lua-chon.test.ts` goes from the answer straight to `markTable`, so it never crosses the HTTP schema and cannot see this.  The guard should apply the same limit as the door, from one shared constant: drop the suggestion when a value is too long, or align the schema.
- **Đề xuất «Chọn một» có giá trị dài hơn 40 ký tự: bấm «Đúng» thì mọi lần xem trước trả 400 và lần nạp bị kẹt** — `src/modules/imports/suggest.ts:201` · medium · AC: AC-4
  Bước mới fromFile() thay danh sách của AI bằng mọi giá trị khác nhau của cột (choicesOf(cells)), nhưng chỉ kiểm SỐ lựa chọn (1 đến 30), không kiểm ĐỘ DÀI từng lựa chọn. Cửa HTTP lại giới hạn `options: z.array(z.string().max(40)).max(30)` (src/modules/imports/imports-http.ts:89), dùng chung cho preview, open và batch. checkFieldDraft cũng không kiểm độ dài lựa chọn, nên không rào nào bỏ đề xuất này.  Đã chạy lại bằng hàm thật (suggestFrom với khách giả, rồi createImportsHandlers.preview): cột «Loại view» 42 dòng, hai nhãn lặp lại «nhìn ra hồ điều hoà và công viên trung tâm» (42 ký tự) và «nhìn ra phố», AI trả single_select với options ["[chữ]"]. Đề xuất được giữ với cả hai nhãn; gửi đúng targetOf(đề xuất) vào preview thì nhận 400 {"error":"bad-request"}, chưa tới bước đọc dữ liệu. Ca đối chứng với nhãn ngắn «nhìn ra hồ» nhận 200.  Hậu quả trên màn (đọc mã import-wizard.tsx, chưa chạy trình duyệt): choose() lưu lựa chọn trước rồi mới gọi refresh(); refresh() gặp 400 thì chỉ hiện banner «failed» và giữ bảng cũ. Lựa chọn hỏng vẫn nằm trong `choices`, nên mọi lần xem trước sau đó và cả lệnh mở lần nạp đều bị 400, cho tới khi người dùng đổi lựa chọn của đúng cột ấy hoặc chọn lại tệp. Không chỗ nào nói nguyên nhân là nhãn quá dài.  Lỗi do thay đổi vòng này: trước đó danh sách là chữ AI trả (với cột chữ như trên là «[chữ]»), nên không vượt 40 ký tự ở ca này. Kết cục ba tầng cho cùng cột không dính, vì danh sách của ba tầng do máy chủ tự tính, không gửi ngược qua cửa khi người dùng không chọn. tests/nap-tep-ai-lua-chon.test.ts không bắt được vì gọi thẳng markTable, không đi qua khuôn của cửa HTTP, và không có ca nhãn dài.  Hướng sửa: bỏ đề xuất khi có lựa chọn dài hơn giới hạn của cửa (dùng chung một hằng số), hoặc nới giới hạn ở cửa cho khớp; thêm ca nhãn 41 ký tự đi qua preview.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): (b14) khai mọi «Chọn một» không đọc được lựa chọn từ tệp đều bị bỏ, nhưng thiếu ca cột không có giá trị nào; gỡ vế ấy thì mọi bài vẫn xanh**
  Người dùng thấy gì: Hiện người dùng không gặp lỗi nào: cột không có giá trị vẫn được bỏ đề xuất đúng. Rủi ro chỉ là sau này ai đó sửa nhầm mà không bài thử nào báo.
  Căn cứ: Không ảnh hưởng người dùng hôm nay, không mất hay lộ dữ liệu; bổ sung bài thử về sau rẻ nên chấp nhận và ghi vết.
  file: `tests/nap-tep-ai-lua-chon.test.ts`
  severity: medium
  Đề xuất: wont-fix

- **The new house-row guard is a business rule that lives only in code; ontology, decision 0082 and AC-4 do not carry it, and the ontology says the opposite (r11 · tệp đã đổi)**
  Người dùng thấy gì: Máy không bao giờ đề xuất cột «Dãy» là toà nhà, và chủ kho đã đồng ý. Nhưng luật này chỉ nằm trong mã, nên người sau đọc tài liệu có thể tưởng là lỗi và gỡ nó.
  Căn cứ: Hành vi người dùng thấy đã đúng và đã được chủ kho đồng ý; chỉ thiếu ghi chép, sửa sau rẻ và không ảnh hưởng dữ liệu.
  file: `src/modules/imports/suggest.ts`
  severity: medium
  Đề xuất: known-limits

- **The re-measure shows phone and account numbers can still reach Claude in two ways that are not among AC-2's declared limits, and no owner decision is recorded (r11)**
  Người dùng thấy gì: Số điện thoại hay số tài khoản có thể rời máy sang AI nếu bị viết bằng chữ, lẫn chữ giống số, hoặc tách ra nhiều cột hay nhiều dòng. Đội đã đo trên 55 tệp thử và không thấy ca nào, nhưng chưa đo trên tệp thật của công ty.
  Căn cứ: Dữ liệu cá nhân đã rời máy thì không thu hồi được, nên cần chủ kho nói rõ chấp nhận giới hạn này; khả năng xảy ra thấp theo số đo hiện có.
  file: `_acceptance/nap-tep-ai-de-xuat/evidence/do-lai-so-kieu-lach.txt`
  severity: medium
  Đề xuất: known-limits

- **The comment on the system words cites the first, red E6 run, which did not measure the current words (r11 · tệp đã đổi)**
  Người dùng thấy gì: Không ảnh hưởng người dùng. Chỉ có một ghi chú trong mã trỏ nhầm tới lần đo cũ, nên người đọc sau có thể nghĩ lời dặn hiện tại chưa được đo.
  Căn cứ: Chỉ là chú thích, không đổi gì người dùng thấy; sửa lúc nào cũng được, rất rẻ.
  file: `src/ai/column-meaning.ts`
  severity: low
  Đề xuất: wont-fix

- **A suggested single-choice field takes its option list from at most 8 masked examples, so pressing «Đúng» replaces the complete list with a partial one or with the mark «[chữ]» (r11 · tệp đã đổi)**
  Người dùng thấy gì: Khi máy đề xuất một trường «Chọn một» và người bấm «Đúng», danh sách lựa chọn có thể thiếu giá trị hoặc chỉ còn chữ «[chữ]». Các ô đã đọc được trước đó lại thành câu hỏi mới và người không thấy trên màn rằng danh sách đã đổi.
  Căn cứ: Không mất dữ liệu và người có thể làm lại, nhưng gây thêm câu hỏi khó hiểu cho người nạp tệp; cần sửa riêng vì chạm cách dựng danh sách lựa chọn.
  file: `src/modules/imports/suggest.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 4 (assertion âm-tính-một-mình): ca a-05.csv của nap-tep-ai-cot-day xanh dù gỡ luật «dãy» (r11 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Một ca thử không bắt được việc luật «dãy» bị gỡ, nhưng ba ca thử khác vẫn bắt được.
  Căn cứ: Luật vẫn được các ca khác canh giữ, nên rủi ro cho người dùng thấp; chỉ là bài thử thiếu chặt.
  file: `tests/nap-tep-ai-cot-day.test.ts`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): «each at its own edge» chỉ đo mép của một trong ba ngưỡng (r11 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Bài thử chấm đạt hay trượt chưa canh đúng mép hai ngưỡng, nên một lần sửa sai ở mép có thể không bị bắt.
  Căn cứ: Chỉ ảnh hưởng bộ đo nội bộ, không ảnh hưởng dữ liệu hay màn của người dùng; thêm ca thử sau rất rẻ.
  file: `tests/nap-tep-ai-cach-dem.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): (b12) khai lượt đo E6 đi tiếp qua tệp «không có câu trả lời» nhưng thiếu ca quá giờ, bỏ nhánh «timeout» thì mọi bài vẫn xanh (r10)**
  Người dùng thấy gì: Nếu một lời gọi AI quá giờ trong lượt đo trả tiền, lượt đo có thể dừng giữa chừng và người chạy phải chạy lại. Màn nạp tệp của người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ ảnh hưởng người chạy đo nội bộ, không mất dữ liệu, chạy lại là xong; hậu quả mới đọc từ mã chứ chưa chạy thử, nên ghi lại như một giới hạn đã biết.
  file: `tests/nap-tep-ai-tra-loi.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp của ngưỡng thật): (b9) khai ngưỡng «câu còn» đỏ khi đứng riêng nhưng đo với ngưỡng 0 tự đặt, nên ngưỡng đã ký ≤ 1 câu mỗi tệp không bài nào giữ (r10 · tệp đã đổi)**
  Người dùng thấy gì: Nếu ai đó nới ngưỡng số câu hỏi còn lại cho mỗi tệp, lượt đo trả tiền vẫn báo đạt mà không bài kiểm tra nào báo lỗi. Hiện giá trị vẫn đúng như đã ký.
  Căn cứ: Hiện không có sai lệch nào với người dùng; rủi ro chỉ xuất hiện khi có người sửa ngưỡng sau này, và việc ghim thêm rẻ, làm sau được.
  file: `tests/nap-tep-ai-cach-dem.test.ts`
  severity: low
  Đề xuất: known-limits

- **Comment at the send-out word list cites a guard test file that does not exist (r9 · tệp đã đổi)**
  Người dùng thấy gì: Người sửa danh sách từ được phép rời máy có thể tin rằng có bài kiểm tự động đối chiếu mọi từ với nguồn, trong khi một phần danh sách không được đối chiếu. Người dùng cuối không thấy gì khác.
  Căn cứ: Hậu quả nhẹ và chỉ chạm người bảo trì, không làm mất hay lộ dữ liệu của người dùng; sửa sau rất rẻ.
  file: `src/modules/imports/known-words.ts`
  severity: low
  Đề xuất: known-limits

- **With the real SDK a malformed answer, or a refusal that carries text, throws a plain AnthropicError: the log records «error» instead of «invalid»/«refused», and one such answer aborts the whole paid eval (r9 · tệp đã đổi)**
  Người dùng thấy gì: Khi AI trả lời sai khuôn hoặc từ chối kèm chữ, người dùng vẫn đi tiếp bằng câu hỏi của máy như thường. Nhưng nhật ký ghi chung là lỗi, và một lần đo trả tiền có thể dừng giữa chừng vì một câu trả lời hỏng.
  Căn cứ: Người dùng không mất gì và tự đi tiếp được; thiệt hại là tiền đo bị bỏ và nhật ký kém rõ, sửa sau không đắt.
  file: `src/ai/column-meaning.ts`
  severity: medium
  Đề xuất: known-limits

- **The fixed max_tokens of 2048 cuts the answer for a file with more than about 30 open columns, so every guess for that file is lost with no sign of why (r9 · tệp đã đổi)**
  Người dùng thấy gì: Với tệp có rất nhiều cột chưa rõ nghĩa, máy sẽ không đề xuất cho cột nào, dù đã tốn một lần gọi. Người dùng vẫn ghép tay bằng câu hỏi như hôm nay.
  Căn cứ: Không mất dữ liệu và không sai kết quả, chỉ mất sự hỗ trợ ở đúng loại tệp rộng nhất; người dùng tự làm được nên chấp nhận và ghi lại.
  file: `src/ai/column-meaning.ts`
  severity: medium
  Đề xuất: known-limits

- **NAP_TEP_AI_DUNG can silently switch off the signed 80% threshold of the eval when it is blank or not a plain number (r9)**
  Người dùng thấy gì: Nếu ai đó đặt sai giá trị ngưỡng khi chạy đo, bài đo có thể báo đạt dù tỉ lệ đúng thấp. Người dùng sản phẩm không bị ảnh hưởng trực tiếp.
  Căn cứ: Cần một thao tác sai có chủ ý của người chạy đo, không chạm dữ liệu người dùng; sửa rẻ nhưng hậu quả hẹp.
  file: `evals/nap-tep-ai/run.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): ca «makes no call when the server has no key» của E5 (3) nay không bao giờ tới nhánh thiếu khoá (r9)**
  Người dùng thấy gì: Một bài kiểm tự động khai là kiểm trường hợp máy chủ thiếu khoá nhưng thực ra không tới được trường hợp đó. Người dùng không thấy khác biệt, vì trường hợp này còn được kiểm ở chỗ khác.
  Căn cứ: Không có hậu quả với người dùng; chỉ là bằng chứng kiểm yếu đi một chỗ đã có lớp bảo vệ khác.
  file: `tests/nap-tep-ai-mot-cua.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (đối chứng dương rỗng): rào «seed never reached the rule» của E2 (b) không thể đỏ, vì ô «gấp» luôn cho cột một giá trị (r9)**
  Người dùng thấy gì: Một bài kiểm chống rò dữ liệu cá nhân có thể không phát hiện được trường hợp mẫu thử không đi qua luật che. Chưa có bằng chứng dữ liệu thật bị lộ.
  Căn cứ: Rủi ro nằm ở chỗ bài kiểm có thể bỏ sót một lỗi che dữ liệu sau này, chưa phải lỗi đang xảy ra; sửa bài kiểm rẻ và làm được sau.
  file: `tests/nap-tep-ai-ro-ri.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp phân biệt): «AI sai hết → below threshold» xanh nhờ ngưỡng đúng, nên việc đếm đề xuất SAI của E6 không bài nào đo (r9 · tệp đã đổi)**
  Người dùng thấy gì: Nếu cách đếm đề xuất sai bị hỏng sau này, ngưỡng sai tối đa của lần đo trả tiền có thể không bao giờ báo đỏ. Hiện chưa có lỗi nào gây hại cho người dùng.
  Căn cứ: Chỉ làm yếu một phép đo nội bộ, không ảnh hưởng dữ liệu hay thao tác của người dùng; bổ sung sau rẻ.
  file: `tests/nap-tep-ai-cach-dem.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): (b5) «the names of the test files stay as typed» chạy trên 29 tên chép tay, trong khi bộ tệp nay gửi 227 tên cột (r9)**
  Người dùng thấy gì: Bài kiểm về tên cột gửi cho AI chỉ xét một phần nhỏ các tệp thử, nên vài tên cột bị đổi chữ chưa được ghi nhận. Các thay đổi này làm tên mất chữ chứ không làm lộ thêm dữ liệu.
  Căn cứ: Tên cột bị che nhiều hơn mức cần là hướng an toàn, không lộ dữ liệu; hậu quả nhẹ và mở rộng bài kiểm sau rất rẻ.
  file: `tests/nap-tep-ai-cho-qua.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 và 5: (b7) khai «mỗi từ có trong nguồn NÓ KHAI» nhưng chỉ kiểm từ có mặt ở bất kỳ nguồn nào, và bỏ ngoài cả danh sách từ chỉ trường số (r9)**
  Người dùng thấy gì: Nếu ai đó thêm nhầm một từ vào danh sách từ được phép gửi cho AI, không bài kiểm nào bắt được. Hiện chưa có từ nào đang bị thêm nhầm.
  Căn cứ: Rủi ro phụ thuộc vào thay đổi sai trong tương lai và chỉ làm lộ một từ chung chứ không phải dữ liệu người; bổ sung bài kiểm sau là rẻ.
  file: `tests/nap-tep-ai-cho-qua.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính xanh vì lý do khác): (b6) coi tệp KHÔNG ĐỌC ĐƯỢC là «không chắc, không gọi», nên một trong 39 tệp thiếu tiêu đề không hề chạm luật (r9)**
  Người dùng thấy gì: Một trong số tệp thử về trường hợp thiếu dòng tiêu đề được tính là đã qua kiểm nhưng thực ra bị dừng sớm vì tệp không đọc được. Người dùng không thấy khác biệt.
  Căn cứ: Chỉ ảnh hưởng một tệp thử trong bộ kiểm và kết cục đúng như mong đợi; chi phí sửa không đáng so với hậu quả bằng không với người dùng.
  file: `tests/nap-tep-ai-cho-qua.test.ts`
  severity: low
  Đề xuất: wont-fix

- **E4, E10, E11 and E12 now run the permission table of every API door, but their `paths` leave out the code that decides those permissions (r8 · tệp đã đổi)**
  Người dùng thấy gì: A change to shared permission code might not trigger a re-check of the permission tests, so an old green result could be reused. Users see nothing directly unless a later break slips through.
  Căn cứ: Nhẹ với người dùng vì chỉ làm kiểm tra có thể bỏ sót, không làm mất hay lộ dữ liệu, và sửa sau không đắt.
  file: `_acceptance/nap-tep-ai-de-xuat/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **E6 keeps the narrow `paths` that round 7 reported for E1-E3, although it runs the same redaction and matching code (r8 · tệp đã đổi)**
  Người dùng thấy gì: An old accuracy or leak result from the real-AI check might be reused after related code changes. Users are not affected directly.
  Căn cứ: Nhẹ vì chỉ ảnh hưởng độ tin cậy của lần kiểm tra, không làm mất hay lộ dữ liệu, và sửa sau không đắt.
  file: `_acceptance/nap-tep-ai-de-xuat/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **The wider honorific rule reads «Ghi chú» as «chú» plus a name, so note headers, cell text and the reason shown on screen lose real words to «[Tên]» (r8)**
  Người dùng thấy gì: Columns named like «Ghi chú» may be sent with a distorted name, so the machine guesses worse, and the reason line on screen can show «[Tên]» in place of a real word. No personal data is exposed.
  Căn cứ: Hậu quả nhẹ: chỉ làm máy đoán kém hơn và câu lý do đôi khi sai chữ, không lộ dữ liệu, người dùng vẫn tự chọn cột đúng.
  file: `src/modules/imports/redact.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, chỉ có điểm-case): luật che nhận 16 họ, mỗi họ có dấu và không dấu, nhưng bài chỉ thử «Nguyễn» và «Trần» (r8)**
  Người dùng thấy gì: If a surname were dropped from the masking list later, no test would warn, and names with that surname could be sent unmasked. Today the behaviour is correct.
  Căn cứ: Hiện chưa có dữ liệu nào bị lộ; rủi ro chỉ xuất hiện khi sửa sau này, và thêm bài thử sau thì rẻ.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính xanh vì lý do khác): 10 trong 14 chuỗi gieo của bộ kiểm rò rỉ không bao giờ nằm trong giá trị được gửi, nên «0 leak» của chúng không đo luật che (r8)**
  Người dùng thấy gì: The leak check reports zero leaks for many seeded phone and account numbers that were never going to be sent anyway, so it proves less than it appears to. Real masking is measured elsewhere.
  Căn cứ: Không có dữ liệu nào bị lộ thật; chỉ là bài đo yếu hơn lời hứa, và các luật che đã có bài đo riêng.
  file: `tests/nap-tep-ai-ro-ri.test.ts`
  severity: medium
  Đề xuất: known-limits

- **E1, E2 and E3 do not declare the source files they measure (unicode-numerals.ts, suggestion.ts), so stale green evidence can be carried forward (r7 · tệp đã đổi)**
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

- **The 536-line numeral table has no committed generator, only a written recipe (r6)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng hiện nay. Về sau, khi chuẩn Unicode đổi, người bảo trì có thể khó dựng lại đúng bảng ký tự số dùng để che số tài khoản.
  Căn cứ: Chỉ là rủi ro bảo trì về sau, không mất hay lộ dữ liệu hôm nay, và bài kiểm tra đếm sẽ báo khi bảng lệch.
  file: `src/modules/imports/unicode-numerals.ts`
  severity: low
  Đề xuất: known-limits

- **The test's value oracle reads the same table as the code under test, despite its comment (r6)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng: số tài khoản vẫn được che. Chỉ là một bài kiểm tra tự đối chiếu với bảng của chính nó nên khó bắt lỗi giá trị bị đổi chỗ.
  Căn cứ: Không gây lộ dữ liệu, chỉ làm bài kiểm tra yếu hơn lời mô tả của nó, và sửa sau không tốn kém.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (fixture/oracle not independent of the reader): the expected numeral values are read from the rule's own table (r6)**
  Người dùng thấy gì: Người dùng không thấy khác biệt và không có dữ liệu người nào bị lộ. Chỉ có phần khẳng định «đọc đúng giá trị số» chưa được kiểm bằng nguồn độc lập.
  Căn cứ: Hậu quả nhẹ: không mất hay lộ dữ liệu, chỉ là độ tin cậy của bài kiểm tra, và có thể bổ sung vài giá trị ghim tay về sau.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: low
  Đề xuất: known-limits

- **The generated test draws only the circled digits that NFKC already maps, so it cannot see the forms the rule misses (r5)**
  Người dùng thấy gì: Bài kiểm tra tự động chỉ thử một phần các kiểu chữ số lạ, nên có thể báo xanh dù còn kiểu số điện thoại lọt ra ngoài. Người dùng không thấy gì trực tiếp, nhưng rủi ro lộ số bị che giấu khỏi phép đo.
  Căn cứ: Lỗi này nằm ở bài kiểm tra chứ không làm lộ thêm dữ liệu so với lỗi che số đã nêu riêng; nếu lỗi che số được sửa thì phần còn lại chỉ là độ tin cậy của phép đo và có thể ghi nhận.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5: tuyên quét LỚP «mọi ký tự có giá trị chữ số 0–9 theo Unicode» nhưng bảng dạng chữ số là danh sách điểm viết tay, nên ❶ và ➊ vẫn lọt mà bài sinh không thấy (r5)**
  Người dùng thấy gì: Phép kiểm tra tự động tuyên bố phủ mọi kiểu chữ số nhưng thực tế chỉ thử một số kiểu, nên xanh giả. Người dùng không thấy ngay, nhưng một số điện thoại viết bằng kiểu số lạ có thể bị gửi đi mà không ai phát hiện.
  Căn cứ: Hậu quả trực tiếp với dữ liệu đã được tính ở lỗi che số; phần này chỉ làm phép đo kém tin cậy, người ký có thể chấp nhận và ghi lại, sửa sau rẻ hơn.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: high
  Đề xuất: known-limits

- **Negative-only assertion (shape 4): the new mixed-gap matrix and the generated sweep check only that no digit is left, with no mark check and no pinned 'leaked: <form>' message (r4)**
  Người dùng thấy gì: The masking checks for phone numbers are looser than they could be. If a later change wrote the wrong mark or deleted the text around a number, these checks would still pass. Users see nothing wrong today.
  Căn cứ: There is no effect on users now and no data is lost or exposed; the gap only makes a future mistake harder to catch, and the checks can be tightened cheaply later.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình dạng 4): ma trận quét lớp separator chỉ assert not.toMatch(/\d/), không có đối chứng dương cho cái GAP vừa nới (r3)**
  Người dùng thấy gì: Khoảng giá hoặc khoảng ngày trong ô có thể bị che nhầm thành số tài khoản trước khi gửi cho máy đoán, nên máy có ít thông tin hơn để đoán cột. Dữ liệu người dùng không bị lộ và không bị sửa.
  Căn cứ: Hậu quả nhẹ: chỉ làm máy đoán kém chính xác hơn ở vài cột, không lộ dữ liệu, và người dùng vẫn tự chọn được nghĩa của cột.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình dạng 5): luật nhận tới 3 dấu giữa hai nhóm số, ma trận chỉ dựng mỗi khe một dấu (r3)**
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

- **Shape 5: the test claims to sweep a whole class but only checks single cases. The matrix copies the regex's own separators, so unlisted separators still leak an account number in clear (r2)**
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

- **src/ai redefines the five custom field kinds instead of having them passed in (r1 · tệp đã đổi)**
  Người dùng thấy gì: Nếu sau này thêm kiểu trường riêng thứ sáu, máy đoán sẽ chưa biết đề xuất kiểu đó cho tới khi ai đó sửa thêm một chỗ nữa. Hiện nay người dùng không thấy khác biệt nào.
  Căn cứ: Nhẹ: chỉ xảy ra khi có kiểu trường mới, không mất hay lộ dữ liệu, và kiểu cũ vẫn chạy đúng.
  file: `src/ai/column-meaning.ts`
  severity: low
  Đề xuất: known-limits

- **The product system prompt for Claude is written in Vietnamese, against the repo's language rule for AI instructions (r1 · tệp đã đổi)**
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

- **Shape 3: the masking matrix checks that the mark is present, but the promise is that the original text is gone (r1)**
  Người dùng thấy gì: Bài kiểm tra che tên và thư điện tử có thể bỏ sót trường hợp chỉ che được một phần, nên một lần sửa sau này có thể làm lộ nửa tên mà bài kiểm tra vẫn xanh.
  Căn cứ: Vừa: không ảnh hưởng người dùng hôm nay, nhưng là lưới an toàn yếu cho dữ liệu người; bổ sung rẻ và tự làm được sau.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 4: the E1 red check has no pinned message ('leaked: <dạng>', 'unchecked suggestion') and no red run in the log (r1)**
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
