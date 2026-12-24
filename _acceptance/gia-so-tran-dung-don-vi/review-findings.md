# Review findings: gia-so-tran-dung-don-vi (round 3)

## Trong hợp đồng

- **Ô số trần có phần lẻ ở cột nghìn đồng bị làm tròn TRƯỚC khi nhân 1.000, nên giá ghi lệch tới 500 đồng mà không hỏi** — `src/modules/imports/cell-readers.ts:238` · low · AC: AC-2
  `readDoubted` lấy `full = bareInFull(raw)`, tức `readPrice(raw).value`. `readPrice` (src/modules/listings/edit-rules.ts) đã `Math.round` về đồng nguyên, rồi dòng 238 mới trả `full * 1000`. Phần lẻ của nghìn đồng vì thế mất trước phép nhân.  Đã chạy qua đường thật (matchColumns, aboutOf, markTable) ở HEAD, cột «Giá (nghìn đồng)»: - `4567890,5` và `4567890.5` ra 4567891000, đúng phải là 4567890500. - `1234567,4` ra 1234567000, đúng phải là 1234567400. - `100000000,4` ra 100000000000 (`price-thousand`), dù nhân ra 100.000.000.400, quá trần 100 tỷ của AC-2, nên đúng ra phải hỏi.  Cả ba ô có mark `fixed`, why `price-thousand`, không ô nào bị hỏi. Xem trước hiện ba số lẻ của tỷ nên không lộ phần lệch. Trái AC-2 («số trần nhân 1.000 ra … thì ô đọc thành giá ấy»).  Hậu quả nhẹ: lệch tối đa 500 đồng mỗi giá, và chỉ ở ô có phần lẻ (thường do công thức Excel). Hướng sửa: nhân trên số chưa làm tròn rồi mới `Math.round`, và xét ngưỡng 100 triệu trên số chưa làm tròn.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật ontology `price-unit-doubted-asks` nói sai khi người nạp chọn «Triệu đồng mỗi m²», và khi chọn «Đồng» với số dưới một triệu**
  Người dùng thấy gì: Người nạp tệp không gặp gì khác: giá vẫn được đọc hoặc hỏi đúng. Chỉ người sửa phần mềm sau này đọc mô tả quy tắc có thể hiểu sai lúc nào máy còn hỏi một số trần.
  Căn cứ: Không giá nào bị ghi sai hay mất dữ liệu, chỉ là câu mô tả chưa khớp và sửa sau rất rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (assert có mặt thay cho quan hệ): ma trận cột nguyên của E2 chỉ kiểm ô ĐƯỢC PHÉP đổi và đếm số ô đổi, không so giá mới, nên giá chốt nhân sai hệ số vẫn xanh**
  Người dùng thấy gì: Hiện người dùng không gặp lỗi nào. Nhưng nếu sau này phần nhân 1.000 cho cột giá chốt bị sửa sai, bộ kiểm tra tự động có thể không báo và giá chốt sai được lưu mà không ai hay.
  Căn cứ: Đây là lỗ hổng kiểm tra chứ chưa có giá nào sai; nếu về sau sai thì người dùng khó tự phát hiện, nên cần ghi lại để bổ sung, và bổ sung sau thì rẻ.
  file: `tests/support/doc-gia.ts`
  severity: medium
  Đề xuất: known-limits

- **Câu mới trong luật `doubtful-value-asks` của ontology nói sai: nhân 1.000 không phải cách đọc phỏng đoán duy nhất được ghi mà không hỏi (r2 · tệp đã đổi)**
  Người dùng thấy gì: Người nạp tệp không thấy gì khác. Tài liệu nội bộ nói chỉ có một trường hợp máy ghi giá theo phỏng đoán mà không hỏi, trong khi còn trường hợp khác, nên người làm tiếp có thể hiểu sai.
  Căn cứ: Không ảnh hưởng giá hay dữ liệu của ai, chỉ là một câu mô tả chưa đúng, sửa sau rất rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): ma trận cột nguyên của E2 chỉ quét cột giá chào, bỏ hẳn cột giá chốt và tệp hai cột giá, nên lỗi của vòng 1 dựng lại ở giá chốt mà mọi bài vẫn xanh (r2 · tệp đã đổi)**
  Người dùng thấy gì: Hiện người nạp chưa gặp gì. Nhưng nếu về sau cột giá chốt bị đổi sai, ví dụ một giá lệch xa được ghi mà không hỏi, thì các bài kiểm tự động sẽ không báo.
  Căn cứ: Đây là lỗ hổng trong việc tự kiểm chứ chưa phải lỗi của sản phẩm, không mất hay lộ dữ liệu; rủi ro chỉ đến ở lần sửa sau, và bổ sung bài kiểm lúc đó không đắt.
  file: `tests/support/doc-gia.ts`
  severity: medium
  Đề xuất: known-limits

- **Luật đọc giá mới có trong mã nhưng không có trong ontology; hai luật cũ của ImportRun không còn mô tả đúng (r1)**
  Người dùng thấy gì: Người dùng không thấy gì khác trên màn. Bản mô tả nghiệp vụ của sản phẩm chưa ghi các luật đọc giá mới và còn một câu không còn đúng, nên người làm sau dễ hiểu sai máy đọc giá thế nào.
  Căn cứ: Không mất hay lộ dữ liệu và không đổi giá nào được ghi; bổ sung bản mô tả sau này rẻ, nhưng người duyệt nên biết quy ước của kho đang chưa được giữ.
  file: `src/modules/imports/price-header.ts`
  severity: medium
  Đề xuất: known-limits

- **`priceShown` chép lại luật «trường nào là giá» đã có ở `holds` trong cùng tệp (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này thêm một loại giá mới, màn Xem trước có thể không hiện giá máy đã đọc cho loại ấy.
  Căn cứ: Hậu quả chỉ xảy ra khi mở rộng sản phẩm, không mất hay lộ dữ liệu, và sửa sau rẻ.
  file: `src/modules/imports/column-facts.ts`
  severity: low
  Đề xuất: known-limits

- **Đơn vị «Triệu đồng mỗi m²» nhớ từ lần nạp trước: ô «4,650,000» vẫn ghi lặng 4,65 triệu, còn «4.650.000» thì hỏi (r1 · tệp đã đổi)**
  Người dùng thấy gì: Khi máy nhớ từ lần nạp trước rằng giá tính theo mỗi m², một ô viết «4,650,000» vẫn được ghi thành 4,65 triệu mà không hỏi, trong khi «4.650.000» thì được hỏi.
  Căn cứ: Đây là giá sai ghi lặng nên hậu quả nặng, dù đã có từ trước hàng này; Xem trước có hiện giá máy đọc nên người nạp còn cơ hội nhận ra, và việc này đáng được làm thành một việc riêng.
  file: `src/modules/imports/column-facts.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): «every word of the tables in every way to type it» không quét bảng chữ, bỏ 32 chữ đã biết mà E1 và E2 vẫn xanh (r1)**
  Người dùng thấy gì: Hiện người dùng không gặp gì. Nếu sau này một chữ quen bị rơi khỏi danh sách máy biết, một số giá đang đọc được sẽ bị hỏi lại mà bộ kiểm không báo.
  Căn cứ: Hậu quả nếu xảy ra là hỏi thừa chứ không ghi sai lặng theo mô tả của phát hiện, người nạp trả lời được ngay, và bổ sung bài kiểm sau này rẻ.
  file: `tests/gia-so-tran-dung-don-vi-soat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ quét một phần): E2 nói «every import test that stood on the base commit» nhưng bộ lọc bỏ toàn bộ bài nạp tệp ở tests/db, tests/e2e-db và nhóm ghep-cot-* (r1)**
  Người dùng thấy gì: Người dùng chưa gặp gì. Một phần bài kiểm nạp tệp cũ, loại chạy với cơ sở dữ liệu và trình duyệt, không được phép đo này xác nhận là còn nguyên và còn đạt.
  Căn cứ: Hiện không bài cũ nào trong nhóm đó bị sửa, nên rủi ro là chưa được xác nhận chứ không phải lỗi đã thấy; người duyệt nên biết lời tuyên của phép đo rộng hơn việc nó làm.
  file: `_acceptance/gia-so-tran-dung-don-vi/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
