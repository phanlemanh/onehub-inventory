# Review findings: gia-so-tran-dung-don-vi (round 2)

## Trong hợp đồng

- **`readsOtherUnit` coi cột đang đọc theo tỷ dù đơn vị nhớ từ lần nạp trước (mỗi m² hoặc đồng) đã đứng trên: đổi lý do hỏi, và hỏi thêm ô trước đây đọc được** — `src/modules/imports/column-facts.ts:265` · low · AC: AC-7
  `readsOtherUnit: inBillions || said?.unit === "Billion" || said?.unit === "Million"` tính cả `inBillions` khi `said` đã có đơn vị khác. Nhưng `readPriceUnder` chỉ dùng `inBillions` khi KHÔNG có `said`, nên cột ấy thật ra không đọc theo tỷ. Kết quả là `priceDoubtOf` trả `to-100m` cho một cột không đọc theo triệu hay tỷ.  Đã chạy cùng dữ liệu qua đường thật (matchColumns, aboutOf, markTable) trên base 09a07a378 và trên HEAD, cột «Giá chốt» ghép vào Listing.closePrice, không có cột giá chào:  1. Đơn vị nhớ là MillionPerSqm, ô [4,65 ; 4,7 ; 4,8 ; 4.650.000]. Base: cả bốn ô hỏi với lý do `price-per-sqm`. HEAD: ba ô đầu vẫn `price-per-sqm`, riêng 4.650.000 thành `price-unread` («Chưa đọc ra số tiền» thay vì «Giá mỗi m² — gõ giá cả căn»). Hai lý do khác nhau trong cùng một cột, và lý do mới sai.  2. Đơn vị nhớ là Dong, cùng dữ liệu. Base: 4.650.000 đọc là 4,65 triệu. HEAD: ô bị hỏi, dù cột đang đọc theo đồng (ba ô 4,65 ; 4,7 ; 4,8 cũng bị hỏi chứ không đọc theo tỷ).  AC-1 chỉ nói cột đang đọc theo triệu, tỷ hay ngoại tệ, nên hai ca này thuộc AC-7 (giữ như trước). E2 không bắt được: `COLUMN_RUNS` trong tests/support/doc-gia.ts chỉ có đơn vị nhớ Million và Billion, và `mayChangeInColumn` cho mọi cột có `isInBillions` đổi theo AC-1 mà không xét đơn vị nhớ.  Hậu quả nhẹ: không giá nào bị ghi sai lặng, chỉ hỏi thêm hoặc hiện sai lý do. Hướng sửa: chỉ tính `inBillions` khi `said === undefined`, và thêm đơn vị nhớ Dong, MillionPerSqm vào `COLUMN_RUNS`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Câu mới trong luật `doubtful-value-asks` của ontology nói sai: nhân 1.000 không phải cách đọc phỏng đoán duy nhất được ghi mà không hỏi**
  Người dùng thấy gì: Người nạp tệp không thấy gì khác. Tài liệu nội bộ nói chỉ có một trường hợp máy ghi giá theo phỏng đoán mà không hỏi, trong khi còn trường hợp khác, nên người làm tiếp có thể hiểu sai.
  Căn cứ: Không ảnh hưởng giá hay dữ liệu của ai, chỉ là một câu mô tả chưa đúng, sửa sau rất rẻ.
  file: `ontology/entities/ImportRun.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): ma trận cột nguyên của E2 chỉ quét cột giá chào, bỏ hẳn cột giá chốt và tệp hai cột giá, nên lỗi của vòng 1 dựng lại ở giá chốt mà mọi bài vẫn xanh**
  Người dùng thấy gì: Hiện người nạp chưa gặp gì. Nhưng nếu về sau cột giá chốt bị đổi sai, ví dụ một giá lệch xa được ghi mà không hỏi, thì các bài kiểm tự động sẽ không báo.
  Căn cứ: Đây là lỗ hổng trong việc tự kiểm chứ chưa phải lỗi của sản phẩm, không mất hay lộ dữ liệu; rủi ro chỉ đến ở lần sửa sau, và bổ sung bài kiểm lúc đó không đắt.
  file: `tests/support/doc-gia.ts`
  severity: medium
  Đề xuất: known-limits

- **Luật đọc giá mới có trong mã nhưng không có trong ontology; hai luật cũ của ImportRun không còn mô tả đúng (r1 · tệp đã đổi)**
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
