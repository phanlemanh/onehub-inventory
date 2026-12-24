# Review findings: nap-tep-trang-thai-da-giao-dich (round 4)

## Chi tiết kỹ thuật của các mục mới ở vòng 4

### 1. Lượt ghi cuối đọc ghi chú bằng từ điển chưa lọc, lệch với bản xem trước: ghi chú đã hứa bị mất, ghi chú khác tự thêm vào

`src/modules/imports/store.ts:810` · high · source: conventions

Luật mới `dealt-word-never-on-sale` chỉ được áp bên trong `markTable` (`withoutDealtOnSale(given.layer)`, table.ts:460). `writeBatch` lại đọc `batchLayer = await readLayer(runAs)` (store.ts:626) và đưa bản CHƯA lọc ấy vào `learnAtEnd` dưới tên `file.layer` (store.ts:810). `writeFileNotes` (1238) và `fileNoteRulesOf` (1141) dùng bản này để cắt ô lần nữa. Bất biến ghi ngay trong mã («The rule reads the layer the preview read», «by the layer the batch was marked with») vì thế không còn đúng. Luật `cell-split` của ImportRun («no character of the cell is lost») cũng vỡ.

Điều kiện gặp lỗi: sàn đã có câu «Đã cọc» → Active trong từ điển (đúng tình huống của AC-4), và tệp có cột «Ghi chú» trở thành trường riêng mới.

Đã chạy thử hàm thuần của HEAD (`markTable`, `noteHomeOf`, `fileNotesOf`) với đúng điều kiện ấy:
- Ô «Đang bán, Đã cọc»: bản xem trước hứa ghi chú «Đã cọc», lượt ghi cuối không trả ghi chú nào cho dòng này, nên chữ bị mất lặng lẽ.
- Ô «Đã cọc, view sông»: bản xem trước giữ nguyên cả ô để hỏi và không có ghi chú, lượt ghi cuối lại trả thêm ghi chú «view sông».
- Đối chứng với từ điển trống: hai bên khớp nhau.

Chưa chạy qua cửa HTTP với Postgres. Hướng sửa: lọc ở một chỗ mà cả `markTable` và lượt ghi cuối cùng dùng, và thêm ca kiểm so ghi chú xem trước với ghi chú đã ghi khi từ điển có câu cũ.

### 2. Hành vi mới «thay câu cũ, hoàn tác thì trả lại» của từ điển không có trong trang wiki của thực thể

`src/modules/company-config/import-learn.ts:87` · low · source: conventions

AGENTS.md («After you finish a task») yêu cầu: hành vi của một thực thể đổi thì cập nhật `wiki/entities/<entity>.md`. `setAside` và `putBack` cho một lần nhập ngừng dùng câu của sàn mà nó không tạo ra, rồi bật lại khi hoàn tác. Đây là chỗ đầu tiên trong `src` đặt `retired_at = null`.

Bản mô hình đã ghi việc này (`ImportRun.yaml`, luật `learn-on-success` và `undo-whole-import`), nhưng wiki thì chưa:
- `wiki/entities/company-value-alias.md` không đổi dòng nào trong diff. Trang không nói một câu «Đang bán» cho chữ đã giao dịch không có tác dụng khi nạp tệp, bị lần nhập thay, hay được bật lại.
- `wiki/entities/import-run.md` vẫn chỉ nói hoàn tác «ngừng dùng những gì chính lần nhập dạy», không nhắc việc trả lại câu cũ.

Cũng nên ghi rõ: trigger nhật ký quản trị (`app.admin_event_record`, migration 050) xếp lần bật lại này thành `edit`, nên trang nhật ký hiện là «sửa» cách viết riêng.

### 3. Lượt ghi cuối đọc từ điển chưa lọc: ghi chú tách từ ô trạng thái bị mất, hoặc bị thêm khác bản xem trước, khi sàn đã có câu «Đã cọc → Đang bán»

`src/modules/imports/store.ts:1237` · medium · source: bugs

NT-S lọc câu «Đang bán» của chữ đã giao dịch chỉ bên trong markTable (table.ts:460, withoutDealtOnSale). Ở lượt ghi cuối, writeFileNotes (store.ts:1237) và fileNoteRulesOf (store.ts:1140) vẫn dùng `file.layer` = batchLayer, tức kết quả readLayer thô ở store.ts:626. Chú thích ở store.ts:1137 nói luật ấy phải đọc đúng lớp mà bản xem trước đọc; trước NT-S điều đó đúng, nay hai nơi tách ô khác nhau.

Đã chạy markTable rồi fileNotesOf với cùng columns (kèm facts). Từ điển có «Đã cọc» → Active, tệp có cột «Ghi chú» thành trường mới (home.kind = "column"):
- Ô «Đang bán, đã cọc, view sông»: bản xem trước tách ra, note = «đã cọc, view sông», keptCount = 0. Lượt cuối thấy hai phần đọc được nên không tách, fileNotesOf trả []. Chữ «view sông» không vào ghi chú, không nằm trong `kept` (ô không hỏi), và saysOnlyStatus loại cả ô khỏi lịch sử. Chữ mất hẳn mà không báo lỗi.
- Ô «Đã cọc, đang sửa nhà» (trong cột có tách): bản xem trước giữ nguyên ô và hỏi, không có ghi chú. Lượt cuối lại ghi thêm «đang sửa nhà» vào ghi chú của căn.

Đối chứng: từ điển rỗng thì với ô «Đang bán, đã cọc» và «Đã cọc, đang sửa nhà», bản xem trước và lượt cuối ra cùng ghi chú.

Chỉ xảy ra khi ghi chú đi vào cột «Ghi chú» của chính tệp (sàn chưa có trường ấy); khi sàn đã có trường thì outcome.note của markTable được dùng và đúng. Đây lại là loại sàn hợp đồng nhắm tới: đã từng bấm «Đang bán» cho «Đã cọc». Cách sửa: đưa cùng lớp đã lọc vào learnAtEnd, ví dụ export withoutDealtOnSale và áp cho batchLayer. Đã chạy bằng hàm thuần, chưa chạy trên cơ sở dữ liệu.

### 4. Dòng «Đang bán» vừa trả lời câu đối chiếu với đề xuất bán lại hiện thành hộp «Cần lý do ngừng»

`src/modules/imports/status-questions.ts:121` · low · source: bugs

Nhóm «reason» nhận mọi ô có why = "chosen" và có câu trả lời trong choices.cells, không kiểm dòng ấy từng là Ngừng hẳn thiếu lý do. Nhưng câu «proposal-against» của NT-C3 cũng được trả lời qua choices.cells và cũng cho why = "chosen" (contestedStatus, table.ts:525).

Đã chạy: tệp có cột [Mã căn, Trạng thái, Giá bán, Nội thất], dòng đầu là «Đang bán» với Nội thất «Đầy đủ, đã bán», người nhận đề xuất bán (proposals.sold = true).
- Chưa trả lời: có đúng một câu proposal-against, statusGroupsOf trả [].
- Trả lời dòng ấy là «Active» hoặc «Hold»: ô đã xong (fixed/chosen, không còn câu hỏi ở cột trạng thái), nhưng statusGroupsOf trả {kind: "reason", spelling: "Đang bán", rows: [0], chosen: {value: "Active"}}.

Hậu quả: vừa trả lời xong, màn vẽ thêm một ReasonBox «Đang bán» với ba nút lý do và câu «Cần lý do ngừng. Chưa chọn thì căn ở «Chưa đủ để rao»». Câu ấy sai: tệp ghi Đang bán, dòng chưa bao giờ Ngừng hẳn, và căn sẽ được ghi Đang bán hoặc Tạm ngừng. AC-1 chỉ cho hộp này với dòng Ngừng hẳn không có lý do. Cần phân biệt dòng đã trả lời câu status-needs với dòng đã trả lời câu proposal-against.

### 5. Hình dạng 5 (tuyên quét lớp nhưng danh sách thiếu phần tử): E7 tuyên «chạy trọn các bài cũ của nạp tệp và lịch sử căn» nhưng lọc theo tiền tố tên tệp nên bỏ sót nhiều bài cũ của đúng lớp ấy

`_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh:103` · medium · source: measurement

evals.yaml E7 hứa «chạy trọn các bài cũ của nạp tệp và lịch sử căn», và chay.sh dòng 35 ghi «AC-6: no old case is left out». Các lệnh ở dòng 103-107 chỉ chọn theo tiền tố gõ tay: tests/nhap-, tests/nap-tep-, tests/them-can-tren-luoi, tests/db/nhap-, tests/db/nap-tep-, tests/db/lich-su-, tests/e2e-db/nhap-, nap-tep-, dan-. Không có phép đếm nào so tập đã chạy với tập bài có nhập modules/imports hay đọc lịch sử.

Các bài cũ thuộc lớp này nhưng không được chạy:
- tests/db/hoan-tac-lan-nhap-lon.db.test.ts: hoàn tác lần nhập qua cửa thật. Diff này sửa đúng retireLearned (thêm putBack) mà undoImport gọi.
- tests/db/them-can-tren-luoi.db.test.ts: có nhóm ca «xem truoc dan» đi qua markTable. E7 chỉ chạy bản đơn vị cùng tên.
- tests/e2e-db/lich-su-cua-can.spec.ts và lich-su-muc-thue-phi.spec.ts: màn lịch sử, trong khi diff sửa history.tsx. Phần database có chạy lich-su-, phần trình duyệt thì không.
- src/modules/listings/ui/history-copy.test.ts, trong khi history-copy.ts bị sửa.
- tests/ghep-cot-*.test.ts(x), tests/db/ghep-cot-noi-ro-ly-do-chan.db.test.ts, tests/db/khoa-khop-can.db.test.ts và vài bài khác có nhập modules/imports.

Hậu quả: một hồi quy ở hoàn tác, hộp dán hay màn lịch sử vẫn để E7 xanh. Vòng 1 đã báo cùng dạng này cho nhóm tests/db/nap-tep-*; bản sửa chỉ thêm đúng nhóm ấy, không quét cả lớp.

### 6. Hình dạng 4 (thông điệp ghim không thuộc về lời khẳng định cần chứng minh): câu đỏ «a row lost its reason» của E2 nằm trên mã HTTP của hàm preview dùng chung

`tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts:133` · medium · source: measurement

Hàm preview() dùng chung cho E2, E4, E5, E6 và E13 ghim `expect(res.status, "a row lost its reason").toBe(200)`. Chiều đỏ của E2 trong hai-chieu.mjs bỏ dòng `reason: z.enum(REASON_VALUES).optional()` khỏi khuôn cửa. Khuôn ấy là `.strict()` (imports-http.ts dòng 142), nên cửa trả 400 ngay ở preview và bài dừng tại dòng 133.

Vì vậy chiều đỏ không bao giờ tới lời khẳng định thật ở dòng 253, nơi so 201 dòng đã ghi với lý do đã chọn. hai-chieu.mjs vẫn báo «đỏ đúng câu» vì chuỗi trùng. Mọi lỗi 4xx hay 5xx khác của preview, ở bất kỳ eval nào dùng hàm này, cũng in câu «a row lost its reason». Chưa có bằng chứng rằng phép so dữ liệu của E2 đỏ khi một dòng thật sự mất lý do ở lượt ghi thứ hai.

Vòng 3 đã báo điểm này. Tệp có đổi từ đó nhưng dòng ấy vẫn còn.

### 7. Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «a line of words in the status column asks nothing» tự gõ `about` thay vì lấy từ aboutOf

`tests/nap-tep-trang-thai-da-giao-dich.test.tsx:275` · low · source: measurement

Ca này canh lỗi trong hợp đồng của vòng 3 (dòng tiêu đề nhóm sinh hộp hỏi). Nó đưa thẳng `about: { textRows: [0], contexts: [] } as never` vào markTable. `textRows` là đầu ra của aboutOf → readTextRows (group-rows.ts), tức bên quyết định dòng nào là dòng chữ. Bài gõ sẵn kết quả ấy và dùng `as never` để tắt kiểm kiểu, không rút từ bên viết rồi đọc bằng bên đọc.

Tôi đã chạy aboutOf trên bốn bảng của ca này: hôm nay nó trả đúng [0] ở cả bốn, nên fixture đang khớp. Nhưng nếu readTextRows sau này thôi coi «ĐÃ BÁN» hay «Đang giao dịch» đứng một mình ở cột trạng thái là dòng chữ, màn thật sẽ lại hỏi về dòng tiêu đề mà ca này của E3 vẫn xanh. Các bài khác trong tệp này và bài database của hàng không có ca nào đưa dòng tiêu đề ở cột trạng thái qua aboutOf thật.

## Trong hợp đồng

Không có finding nào trong hợp đồng ở vòng này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Lượt ghi cuối đọc ghi chú bằng từ điển chưa lọc, lệch với bản xem trước: ghi chú đã hứa bị mất, ghi chú khác tự thêm vào**
  Người dùng thấy gì: Ở sàn từng dạy máy rằng «Đã cọc» là Đang bán, ghi chú của căn sau khi nạp có thể khác bản xem trước: phần chữ đã hứa giữ lại bị mất mà không báo, hoặc có thêm ghi chú người dùng không thấy trước.
  Căn cứ: Hậu quả nặng vì có thể mất chữ trong tệp của người dùng mà họ không biết để nạp lại, nên đáng làm thành một việc riêng có tiêu chí cho ghi chú; người ký nên cân nhắc việc này trước khi cho ra.
  file: `src/modules/imports/store.ts`
  severity: high
  Đề xuất: new-contract

- **Hành vi mới «thay câu cũ, hoàn tác thì trả lại» của từ điển không có trong trang wiki của thực thể**
  Người dùng thấy gì: Người dùng không thấy gì khác; chỉ tài liệu nội bộ chưa kể rằng một lần nhập có thể tạm thay cách viết riêng của sàn và hoàn tác thì trả lại.
  Căn cứ: Không ảnh hưởng dữ liệu hay màn hình của người dùng, bổ sung sau rất rẻ.
  file: `src/modules/company-config/import-learn.ts`
  severity: low
  Đề xuất: known-limits

- **Lượt ghi cuối đọc từ điển chưa lọc: ghi chú tách từ ô trạng thái bị mất, hoặc bị thêm khác bản xem trước, khi sàn đã có câu «Đã cọc → Đang bán»**
  Người dùng thấy gì: Khi sàn chưa có trường ghi chú riêng và từng nhớ «Đã cọc» là Đang bán, những chữ như «view sông» trong ô trạng thái có thể biến mất sau khi nạp, hoặc căn nhận ghi chú khác với bản xem trước.
  Căn cứ: Mất chữ lặng lẽ là hậu quả nặng và người dùng khó tự phát hiện; phạm vi hẹp theo điều kiện của sàn, nên xử lý thành việc riêng cùng với mục ghi chú tương tự.
  file: `src/modules/imports/store.ts`
  severity: medium
  Đề xuất: new-contract

- **Dòng «Đang bán» vừa trả lời câu đối chiếu với đề xuất bán lại hiện thành hộp «Cần lý do ngừng»**
  Người dùng thấy gì: Sau khi trả lời câu đối chiếu về một căn có dấu hiệu đã bán, màn có thể hiện thêm hộp «Cần lý do ngừng» với câu cảnh báo sai, dù căn không hề ngừng hẳn.
  Căn cứ: Chỉ xảy ra ở trường hợp hẹp và gây bối rối trên màn, theo mô tả thì căn vẫn được ghi đúng trạng thái đã chọn và không lộ dữ liệu; sửa sau được.
  file: `src/modules/imports/status-questions.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng danh sách thiếu phần tử): E7 tuyên «chạy trọn các bài cũ của nạp tệp và lịch sử căn» nhưng lọc theo tiền tố tên tệp nên bỏ sót nhiều bài cũ của đúng lớp ấy**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào; nhưng lần kiểm này không chạy hết các bài cũ, nên một chỗ hỏng ở hoàn tác, hộp dán hay màn lịch sử có thể không bị bắt ở đây.
  Căn cứ: Là khoảng trống trong việc kiểm chứ chưa phải lỗi đã thấy, không chạm dữ liệu người dùng; người ký nên biết phần nào chưa được chạy lại.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp ghim không thuộc về lời khẳng định cần chứng minh): câu đỏ «a row lost its reason» của E2 nằm trên mã HTTP của hàm preview dùng chung**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào; chỉ là bài kiểm chưa chứng minh được rằng nó sẽ báo động khi một dòng thật sự mất lý do ngừng ở lượt ghi thứ hai.
  Căn cứ: Không ảnh hưởng sản phẩm đang chạy, chỉ giảm độ tin của một bài kiểm và sửa sau rẻ.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «a line of words in the status column asks nothing» tự gõ `about` thay vì lấy từ aboutOf**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì; chỉ khi cách nhận ra dòng tiêu đề đổi về sau thì bài kiểm này có thể không báo việc máy hỏi thừa về dòng tiêu đề.
  Căn cứ: Theo mô tả dữ liệu thử đang khớp thực tế, hậu quả nếu lệch chỉ là một câu hỏi thừa, không mất hay lộ dữ liệu.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Chú thích ở cửa ghi lịch sử của listings còn mô tả luật cũ (luật che tên, số), trái với luật danh sách đóng của quyết định 0100 (r3)**
  Người dùng thấy gì: Người dùng không thấy khác gì. Rủi ro nằm ở lần sửa sau: người làm có thể hiểu sai điều kiện cho chữ trong tệp vào lịch sử căn và vô tình để lọt tên người.
  Căn cứ: Hiện không mất và không lộ dữ liệu, sửa sau rất rẻ, nhưng nên ghi lại vì chỗ mô tả này liên quan đến việc bảo vệ dữ liệu cá nhân.
  file: `src/modules/listings/events.ts`
  severity: low
  Đề xuất: known-limits

- **Số câu hỏi trên nút «Tiếp» ở bước Giá trị và mã không khớp số hộp đang hiện (r3)**
  Người dùng thấy gì: Nút «Tiếp» có thể báo còn nhiều câu hỏi, ví dụ 200, trong khi màn chỉ có một hộp hoặc không có hộp nào ứng với số đó. Người nạp có thể đi tìm câu hỏi không tồn tại.
  Căn cứ: Gây bối rối thật nhưng không làm mất hay lộ dữ liệu và không đổi kết quả nạp, nên có thể ghi là hạn chế đã biết và chỉnh sau.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng danh sách gõ tay thiếu phần tử): PICTURES của E7 thiếu ca chụp ảnh của NT-D vừa ghép vào, nên E7 đỏ giả (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Một phép kiểm nghiệm thu sẽ báo trượt dù sản phẩm đúng, nên người duyệt có thể thấy kết quả đỏ giả.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, nhưng người ký cần biết rằng phép kiểm này còn báo trượt cho tới khi được xử lý, nên ghi nhận không có nghĩa là phép kiểm đã đạt.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 4 (thông điệp ghim không thuộc về lời khẳng định cần chứng minh): câu đỏ «a row lost its reason» của E2 gắn vào mã HTTP của hàm preview dùng chung (r3 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì ngay. Chưa có bằng chứng rằng bộ kiểm sẽ phát hiện nếu sau này một dòng bị mất lý do ngừng bán khi nạp nhiều dòng.
  Căn cứ: Không có lỗi sản phẩm nào được chỉ ra và bổ sung sau tương đối rẻ, nhưng cho tới lúc đó lời hứa mỗi dòng giữ đúng lý do được bảo vệ yếu hơn.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Mô tả của ListingEvent và quyết định 0100 không theo kịp luật giữ chữ gốc đã sửa sau vòng 1 (r2)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người đọc tài liệu sau này có thể hiểu sai vì sao một căn không có chữ trạng thái gốc trong lịch sử.
  Căn cứ: Không mất hay lộ dữ liệu và sản phẩm chạy đúng, chỉ phần giải thích còn thiếu; sửa sau rẻ.
  file: `ontology/entities/ListingEvent.yaml`
  severity: low
  Đề xuất: known-limits

- **Số tài khoản ngắn đã bị che ở cột khác vẫn vào lịch sử khi ô trạng thái viết lại với cách ngắt nhóm khác (r2)**
  Người dùng thấy gì: Một số tài khoản ngắn đã được che ở cột ghi chú vẫn có thể hiện trong lịch sử căn, nếu ô trạng thái viết lại số ấy với cách ngắt nhóm khác. Mọi vai trong sàn đọc được lịch sử này.
  Căn cứ: Đây là lộ dữ liệu tài chính trong nội bộ sàn nên đáng làm thành việc riêng, dù chỉ xảy ra với số 6 đến 8 chữ số bị viết lại khác cách; khách và sàn khác không được finding nêu là đọc được.
  file: `src/modules/imports/status-written.ts`
  severity: low
  Đề xuất: new-contract

- **Hình dạng 2 (không có bên đối chiếu độc lập): bài «the parts of a cell put together are the cell as it may leave» so redactedParts với chính nó (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng chưa gặp gì ngay. Nếu sau này luật che thông tin người bị làm hỏng, bài kiểm tra này sẽ không báo.
  Căn cứ: Hiện chưa thấy dữ liệu nào bị lộ vì điểm này, đây là chỗ hở của việc kiểm tra và bổ sung sau rẻ.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính không đối chứng dương): kỳ vọng của bài «holds back no status typed with its marks» tính từ chính holdsMasked và chấp nhận cả trường hợp không che gì (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng không gặp gì hôm nay. Nếu sau này máy thôi che một tên trong các ví dụ này, bài kiểm tra vẫn báo đạt.
  Căn cứ: Không mất hay lộ dữ liệu ở hiện tại, chỉ là bài kiểm tra lỏng hơn mức nên có và sửa sau rất rẻ.
  file: `tests/nap-tep-trang-thai-da-giao-dich.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Luật nghiệp vụ mới (chữ đã giao dịch, bỏ qua từ điển, thứ tự lý do) không có trong ontology và trang wiki của thực thể (r1)**
  Người dùng thấy gì: Người dùng không thấy khác gì ngay, nhưng tài liệu nghiệp vụ chưa ghi các luật mới. Một câu đã dạy ở Cài đặt có thể vẫn hiện mà không có tác dụng khi nạp tệp, và người làm sau khó biết vì sao.
  Căn cứ: Không mất hay lộ dữ liệu và không đổi hành vi trên màn; bổ sung ghi chép sau vẫn rẻ.
  file: `src/modules/imports/deal-words.ts`
  severity: medium
  Đề xuất: known-limits

- **Danh sách chữ báo bán và báo cọc bị chép lại thay vì dùng một nguồn (r1)**
  Người dùng thấy gì: Hôm nay chưa thấy sai. Nếu sau này thêm một chữ báo bán hay báo cọc mà chỉ sửa một nơi, căn ghi chữ mới ấy vẫn có thể bị đưa lên Đang bán.
  Căn cứ: Rủi ro chỉ xuất hiện khi có người thêm chữ mới, chưa ảnh hưởng ai; ghi lại để người thêm chữ sau này nhớ.
  file: `src/modules/imports/deal-words.ts`
  severity: low
  Đề xuất: known-limits

- **Cửa HTTP viết cứng tập lý do ngừng trong khi nút trên màn lấy từ VALUE_CONCEPTS (r1)**
  Người dùng thấy gì: Hôm nay chưa thấy sai. Nếu sau này thêm một lý do ngừng mới, màn sẽ hiện nút nhưng bấm vào thì lượt gửi bị từ chối.
  Căn cứ: Chỉ xảy ra khi mở rộng danh sách lý do, chưa ảnh hưởng ai, và sửa lúc đó rẻ.
  file: `src/modules/imports/imports-http.ts`
  severity: low
  Đề xuất: known-limits

- **Câu «Chọn một trạng thái» hiện trên ô gõ không có nút (r1 · tệp đã đổi)**
  Người dùng thấy gì: Với ô trạng thái có tên hay số điện thoại, người nạp được bảo chọn một trạng thái nhưng bên dưới chỉ có ô để gõ, không có nút nào.
  Căn cứ: Gây bối rối nhưng không mất hay lộ dữ liệu, người dùng vẫn gõ được trạng thái, và sửa lời nhắc sau này rẻ.
  file: `src/modules/imports/ui/copy.ts`
  severity: low
  Đề xuất: known-limits

- **Ô trạng thái có tên hay số điện thoại hiện câu «Chọn một trạng thái» nhưng chỉ có ô gõ, không có nút (r1)**
  Người dùng thấy gì: Với ô trạng thái có tên hay số điện thoại, màn bảo chọn một trạng thái nhưng chỉ đưa ra một ô trống để gõ.
  Căn cứ: Gây bối rối nhưng không mất hay lộ dữ liệu, người dùng vẫn gõ được trạng thái, và sửa sau rẻ.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng thiếu phần tử): E7 nói «chạy trọn các bài cũ của nạp tệp» nhưng bỏ sót cả nhóm tests/db/nap-tep-* (r1 · tệp đã đổi)**
  Người dùng thấy gì: Lời hứa nạp lại tệp cũ vẫn ra kết quả như trước mới được kiểm một phần. Nếu phần chưa kiểm có sai, người nạp tệp có thể gặp kết quả khác trước mà lượt nghiệm thu không báo.
  Căn cứ: Chưa thấy hành vi nào sai; đây là thiếu sót ở phép kiểm, người ký cần biết phạm vi thật đã kiểm, và chạy bù các bài còn thiếu không tốn nhiều.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (số assert không gắn với số phần tử): E5 khẳng định «số chữ đã chạy bằng số chữ của danh sách» bằng cách đếm chính mảng gõ tay, và mảng ấy thiếu «đã bán T…» (r1 · tệp đã đổi)**
  Người dùng thấy gì: Cách ghi đã bán kèm tháng chưa được thử trọn đường từ nạp tệp đến chặn gửi khách. Nếu dạng này có sai ở đó thì lượt nghiệm thu không phát hiện.
  Căn cứ: Chưa thấy hành vi nào sai và dạng này đã được thử ở bước nhận chữ; thêm ca thử sau này rẻ.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên cả lớp, không có phép đếm): E7 hứa «không bài nào bị bỏ qua thêm so với main» nhưng không lệnh nào đếm bài bị bỏ qua (r1 · tệp đã đổi)**
  Người dùng thấy gì: Lượt nghiệm thu không đếm số bài kiểm bị bỏ qua, nên có thể báo đạt dù một phần bài cũ không thực sự chạy.
  Căn cứ: Không tác động trực tiếp đến người dùng; người ký chỉ cần biết lời hứa này chưa được đo.
  file: `_acceptance/nap-tep-trang-thai-da-giao-dich/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (ma trận sinh từ chính mã đang đo): ca «bảy chữ lỗi công thức» của E4 lặp theo FORMULA_ERRORS của mã, không viết trước và không ghim số 7 (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay không ai thấy sai. Chỉ khi sau này có người bỏ bớt một chữ lỗi bảng tính khỏi danh sách thì chữ ấy có thể lọt vào lịch sử căn mà bài kiểm không báo.
  Căn cứ: Hậu quả rất nhẹ, chỉ là một chữ lỗi bảng tính hiện trong lịch sử, không lộ dữ liệu cá nhân, và khó xảy ra.
  file: `tests/db/nap-tep-trang-thai-da-giao-dich.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
