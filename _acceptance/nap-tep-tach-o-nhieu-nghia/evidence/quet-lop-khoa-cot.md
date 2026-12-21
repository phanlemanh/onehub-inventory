# Quét lớp khoá cột (luật 56, Q11)

Câu hỏi của lớp lỗi: qua `/api/v1/imports`, một câu trả lời giữ dưới khoá của cột (`column|fold(raw)` hay khoá nào phủ cả cột) có thể rơi vào ô của một dòng khác dòng nó được hỏi không.

Nguyên tắc sau khi sửa:
- Câu hỏi do **một cách viết** gây ra thì hỏi về mọi ô viết như thế. Số ô của câu hỏi (`cells`) đếm đúng các ô câu trả lời chạm tới.
- Câu hỏi do **chính một dòng** gây ra (`ROW_BOUND_WHY`) là câu hỏi riêng của dòng đó. Câu trả lời đi trong `choices.cells` dưới khoá `dòng:cột`, đếm trên cả tệp. Nó chỉ mang một giá trị và không bao giờ được nhớ.

Tệp test chung: `tests/nhap-tep-tach-o-quet-lop-khoa-cot.test.ts` (viết là Q). Ca DB chỉ mới viết, chưa chạy.

| Đường | file:line | Buộc vào dòng thế nào | Test chứng minh | Kết luận |
| --- | --- | --- | --- | --- |
| Ô trạng thái tranh chấp sau khi nhận đề xuất | `table.ts:345` (contestedStatus), `:426`, `:603` | Mỗi dòng một câu hỏi, khoá `cellKey(r, cột)`. Đáp án đọc từ `choices.cells` qua `rowAnswerOf` (`table.ts:102`). Không có đáp án thì giữ trạng thái tệp ghi: `writtenValueOf` (`table.ts:95`), ghi ở `store.ts:521`. Đáp án của cột cho cách viết đó không chạm dòng này. | Q: «each contested row asks its own question…», «(a) two rows with the same spelling…», «(a) an answer to the spelling's question does not land…», «(c) with no answer…». DB: «row answers (Q11)», 3 ca. Bẻ thử B1–B4 đều đỏ. | **Lỗi, đã sửa** |
| Ngừng hẳn mà dòng không ghi lý do (`status-needs`) | `table.ts:398` | Trước đây hỏi theo cách viết, hộp gõ gửi `remember: true`. Đáp án không đổi ô nào, nhưng cuối đợt nhập có thể dạy từ điển một bí danh sai cho cả công ty. Nay là câu hỏi của từng dòng, đáp án qua `choices.cells`. | Q: «each such row asks under its own key», «answering one changes that row alone…». Màn: «a typed answer goes to that row alone and is never remembered». Bẻ thử B5, B8 đỏ. | **Lỗi, đã sửa** |
| Cửa `/api/v1` nhận đáp án theo dòng | `imports-http.ts:121` | Bản ghi `cells` chặt: khoá `^\d+:\d+$`, chỉ có `value`. Gửi kèm `remember` hay `raw` thì trả 400. | `tests/nhap-tep-tach-o-cua.test.ts` «choices.cells at the door». DB: «the door refuses a row answer to remember». Bẻ thử B7 đỏ. | Buộc dòng |
| Đáp án theo dòng qua nhiều lô | `store.ts:417`, `mark.ts:194` (cellsAt) | Đếm lại theo `rowOffset` giống `skipRows` (`store.ts:411`). | Q: «a batch reads the answers of its own rows at its own place and no other». Bẻ thử B6 đỏ. | Buộc dòng |
| Khoá dòng lọt vào `values` kèm `remember: true` | `store.ts:642` | `Number("1:2")` ra NaN nên không có cột, vòng học bỏ qua. | DB: «an answer for one contested row reaches that listing alone and teaches the dictionary nothing» (gửi cả `values["1:2"]` kèm `remember`). | Buộc dòng (chưa chạy DB) |
| Câu hỏi giá trị theo cách viết (gõ tay hoặc nút nhóm) | `table.ts:381`, `value-questions.tsx:392`, `:365` | Phủ cả cột **theo thiết kế**: câu hỏi nêu số ô của cách viết, và đáp án chỉ chạm đúng những ô đó. Ô của dòng hỏi riêng không còn được đếm vào. | Q: «one question names every cell of the spelling…». `tests/nhap-tep-gia-tri-nhom.test.ts` (nhóm cách viết). | Phủ cột, đúng thiết kế |
| Nghi ngờ (giá lệch, ngày Excel, số hai cách đọc) | `table.ts:381` (cùng khoá), `value-questions.tsx:365` (`remember: false`) | Nghi ngờ chỉ phụ thuộc giá trị và số liệu của cột, không phụ thuộc dòng. Cùng cách viết thì cùng nghi ngờ, và đáp án không được nhớ. | Q: «a price the column cannot read is asked of every cell of its spelling…». `tests/nhap-tep-gia-tri-nhom.test.ts:162`, `:314`. | Phủ cột, đúng thiết kế |
| Mã lặp ở nhiều dòng (`unit-repeated`, `duplicate-unit`) | `table.ts:319`, `column-facts.ts:311` | Đáp án chính là số dòng được giữ. Cuối đợt nhập bỏ qua cột mã (`store.ts:649`). `duplicate-unit` không hỏi. | Q: «a code on several rows is answered with the row that makes the listing». `tests/nhap-tep-gia-tri-dong.test.ts:171`, `:188`. | Buộc dòng |
| Mã chưa rõ hoặc thiếu (`choices.units` theo `fold(code)`) | `table.ts:240`, `store.ts:758` | Câu hỏi về một mã; mọi dòng ghi mã đó trỏ cùng một căn, theo thiết kế. | `tests/nhap-tep-gia-tri-dong.test.ts:171` | Phủ mã, đúng thiết kế |
| Dòng bỏ ra (`skipRows`) | `table.ts:306`, `store.ts:411` | Số dòng của cả tệp, mỗi lô đếm lại. | `tests/nhap-tep-gia-tri-dong.test.ts:179`, `:188` | Buộc dòng |
| Đề xuất bán (`choices.proposals.sold`) | `table.ts:426` | Một đáp có/không cho cả nhóm, theo thiết kế: câu hỏi nêu đủ các dòng. Dòng tranh chấp bị tách ra hỏi riêng (hàng 1 của bảng). | `tests/nhap-tep-tach-o-de-xuat.test.ts`, DB «proposals (E9, E10)» | Phủ nhóm, đúng thiết kế |
| Trường mới tạo cuối đợt nhập (`allNewFieldCells`) | `store.ts:741` (`readKeyOf`, `split-write.ts:85`), `store.ts:680` | Mỗi ô `dòng:cột` đọc lại đúng khoá cách viết như lúc xem trước. Trường mới không bao giờ là cột trạng thái, nên không có câu hỏi của dòng. | `tests/db/nhap-tep-ghep-cot.db.test.ts:287`, `tests/db/tin-rao-gia-tri-rieng.db.test.ts:845` | Phủ cột, đúng thiết kế |

## Còn mở

- Cột trạng thái: đáp án của dòng tranh chấp là «Withdrawn» thì lấy luôn lý do `sold_elsewhere` của đề xuất. Đáp án «Withdrawn» cho dòng `status-needs` thì vẫn hỏi, vì dòng thiếu lý do. Máy đã chọn cách này, chưa ai chốt.
- Màn chưa có cách trả lời ô tranh chấp. ContestedBox vẫn chỉ hiện hai bên, như phần A đã duyệt. Đáp án theo dòng hiện chỉ đi được qua `/api/v1`.
- Vòng học cuối đợt nhập học mọi `values` có `remember`, kể cả khoá cách viết không có câu hỏi nào hỏi. Điều này không làm đáp án rơi sang dòng khác nên nằm ngoài lớp lỗi này, nhưng chưa được chặn.
