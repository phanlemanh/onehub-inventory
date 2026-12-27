# Review findings: gia-chua-ro-don-vi (round 3)

## Trong hợp đồng

- **Đi qua ô trả lời mà không gõ gì vẫn biến câu trả lời chung cũ của cột thành giá riêng, ghi sai giá 1.000 lần trong im lặng** — `src/modules/imports/ui/value-questions.tsx:703` · medium · AC: AC-10
  AC-10 nói câu trả lời chung không áp cho giá đang hỏi vì lý do khác, và cell-value.ts:362 chặn đúng điều đó khi `written.why !== "price-unread"`. Nhưng câu trả lời chung vẫn nằm trong `choices.values`. Khi giá ấy chuyển sang hỏi vì lý do khác (`price-far`, `price-per-sqm`), nó rời PriceColumnBox và được vẽ bằng ValueBox/TypedAnswer thường. Ô nhập ở đó điền sẵn câu trả lời chung cũ (`defaultValue={choices.values[q.key]?.value}`). `onBlur` (dòng 704) luôn ghi lại, không so với giá trị cũ, và kèm `raw` qua `answerSpelling`. Từ lúc đó `isColumnAnswer` trả false, nên máy coi đây là câu người dùng tự trả lời riêng và ghi giá. Chốt `chooseOne` (dòng 503-504, «Passing through a box says nothing») chỉ bọc các ô nằm trong PriceColumnBox, không bọc các ô này.  Đã chạy lại trên bản sao của mã ở HEAD, dùng component `File` của tests/gia-chua-ro-don-vi-man.test.tsx:  1) Cột `45,000 ; 52,000 ; 48,000`, tiêu đề «Giá». Bấm «45 triệu», rồi chọn đơn vị tệp là «Triệu mỗi m²». Cả ba ô hỏi `m²`, đúng, nhưng ba ô nhập điền sẵn «45 triệu», «52 triệu», «48 triệu». Chỉ blur ô `52,000`, không gõ gì: ô ấy thành giá 52 triệu cho cả căn, và `values` có thêm `raw: "52,000"`.  2) Cột `8.000 ; 9.000 ; 4.650.000.000 ; 4.700.000.000 ; 4.800.000.000 ; 4.900.000.000 ; 30.000 ; 35.000`. Bấm «8 triệu», rồi đổi đơn vị tệp sang «Tỷ». Ô `35.000` hỏi `price-far` với ô nhập điền sẵn «35 triệu». Blur không gõ: ô được ghi 35 triệu, trong khi các ô cùng cột đọc 8 tỷ, 9 tỷ, 30 tỷ.  Hậu quả: người nạp chỉ cần bấm vào ô rồi bấm ra, hoặc Tab qua, là giá đang được hỏi bị ghi bằng câu trả lời mà luật vừa từ chối; câu hỏi biến mất. Bài có sẵn «lets go of the column's answer when the file turns out to say a price per square metre» chỉ đo hàm đọc, không đi qua ô nhập nên không bắt được.  Hướng sửa: không điền sẵn câu trả lời chung vào ô của một câu hỏi khác, và không ghi khi chữ không đổi, như `chooseOne` và `RowAnswer` đã làm.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The unit record's edit foot has a new price-question state that the record pattern file does not describe**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì khác. Rủi ro là một đợt sửa hồ sơ căn sau này đặt nút xác nhận đổi giá trở lại đúng chỗ nút «Lưu», khiến bấm hai lần là đổi giá ngoài ý muốn.
  Căn cứ: Chưa gây hại cho người dùng và không mất hay lộ dữ liệu, bổ sung mô tả sau thì rẻ; việc này đã được hoãn có chủ ý tới cuối đợt, nhưng khi bổ sung cần nhớ cả quy tắc đặt nút chứ không chỉ câu hỏi lệch giá.
  file: `src/modules/listings/ui/listing-record-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): bốn ca «Enter on «Lưu»» của E2b không chứng minh câu hỏi từng hiện**
  Người dùng thấy gì: Người dùng chưa thấy lỗi nào. Nhưng phần kiểm «nhấn Enter hai lần không lưu giá đang được hỏi» chưa thật sự chứng minh điều đó, nên nếu sau này hỏng thì có thể không ai được báo.
  Căn cứ: Đây là lỗ hổng ở bằng chứng chứ chưa phải lỗi đã thấy trên màn, phần bấm chuột đã có đối chứng đầy đủ, và làm chặt thêm sau này thì rẻ.
  file: `tests/e2e/gia-chua-ro-don-vi.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): lưới 2.288 cột vẫn xanh khi không cột nào có câu hỏi và không nút nào được bấm**
  Người dùng thấy gì: Người dùng chưa thấy lỗi nào. Nhưng nếu sau này câu hỏi chung cho cả cột giá biến mất, phần quét diện rộng này vẫn báo đạt.
  Căn cứ: Mã hiện tại có bấm thật hàng chục nghìn lượt và còn một bài kiểm khác chặn trường hợp không có câu hỏi, nên hậu quả hiện nay nhẹ và thêm chặn sau thì rẻ.
  file: `tests/gia-chua-ro-don-vi-quet-cau.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (đo một phần thay cho quan hệ đã hứa): «mỗi nút nằm trọn trong màn» chỉ được đo theo chiều ngang**
  Người dùng thấy gì: Trên điện thoại màn thấp, nếu nút trả lời bị đẩy xuống dưới mép màn thì phần kiểm không phát hiện; người dùng khi đó phải cuộn xuống mới thấy.
  Căn cứ: Hậu quả nhẹ vì người dùng cuộn là tới, không mất hay lộ dữ liệu, chưa thấy nút nào thực sự bị khuất, và đo thêm sau thì rẻ.
  file: `tests/e2e/gia-chua-ro-don-vi.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
