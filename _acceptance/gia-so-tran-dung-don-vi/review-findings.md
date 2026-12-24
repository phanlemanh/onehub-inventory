# Review findings: gia-so-tran-dung-don-vi (round 1)

## Trong hợp đồng

- **Ô mới bị hỏi không còn tính vào ngưỡng 5 giá, nên câu hỏi «xa các giá khác» mất và giá lệch 10 lần được ghi lặng** — `src/modules/imports/column-facts.ts:285` · medium · AC: AC-7
  `prices` nay đọc bằng `readPriceUnder` có nghi ngờ, nên các ô vừa chuyển sang hỏi bị loại khỏi danh sách. Khi số giá còn lại xuống dưới `ENOUGH_PRICES` (5), `priceMedian` thành undefined và phép kiểm `price-far` tắt cho cả cột, kể cả các ô không thuộc luật mới.  Đã chạy cùng dữ liệu trên bản gốc a53ce5447 và trên HEAD: - Cột «Giá (triệu)» với [4650, 4700, 4800, 46500, 4.650.000]: bản gốc hỏi ô 46500 (`price-far`); HEAD ghi 46,5 tỷ, không hỏi. - Cột «Giá (tỷ)» với [4,65 · 4,7 · 4,8 · 46,5 · 4.650.000]: bản gốc hỏi ô 46,5; HEAD ghi 46,5 tỷ, không hỏi.  Ô 46500 / 46,5 không thuộc AC-1 tới AC-5, nên AC-7 đòi giá và dấu giống hệt trước hàng này. Đây là thụt lùi: một giá gõ thừa số 0 trước đây được hỏi, nay ghi lặng, đúng loại lỗi mà hàng này muốn chặn. Ma trận E2 chỉ đo cột một ô nên không thấy.  Hướng sửa: giữ phép kiểm giá xa khi cột đủ 5 giá theo cách đếm cũ (đếm cả ô bị nghi ngờ), còn giá trị giữa vẫn tính từ các ô đọc được.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật đọc giá mới có trong mã nhưng không có trong ontology; hai luật cũ của ImportRun không còn mô tả đúng**
  Người dùng thấy gì: Người dùng không thấy gì khác trên màn. Bản mô tả nghiệp vụ của sản phẩm chưa ghi các luật đọc giá mới và còn một câu không còn đúng, nên người làm sau dễ hiểu sai máy đọc giá thế nào.
  Căn cứ: Không mất hay lộ dữ liệu và không đổi giá nào được ghi; bổ sung bản mô tả sau này rẻ, nhưng người duyệt nên biết quy ước của kho đang chưa được giữ.
  file: `src/modules/imports/price-header.ts`
  severity: medium
  Đề xuất: known-limits

- **`priceShown` chép lại luật «trường nào là giá» đã có ở `holds` trong cùng tệp**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Nếu sau này thêm một loại giá mới, màn Xem trước có thể không hiện giá máy đã đọc cho loại ấy.
  Căn cứ: Hậu quả chỉ xảy ra khi mở rộng sản phẩm, không mất hay lộ dữ liệu, và sửa sau rẻ.
  file: `src/modules/imports/column-facts.ts`
  severity: low
  Đề xuất: known-limits

- **Đơn vị «Triệu đồng mỗi m²» nhớ từ lần nạp trước: ô «4,650,000» vẫn ghi lặng 4,65 triệu, còn «4.650.000» thì hỏi**
  Người dùng thấy gì: Khi máy nhớ từ lần nạp trước rằng giá tính theo mỗi m², một ô viết «4,650,000» vẫn được ghi thành 4,65 triệu mà không hỏi, trong khi «4.650.000» thì được hỏi.
  Căn cứ: Đây là giá sai ghi lặng nên hậu quả nặng, dù đã có từ trước hàng này; Xem trước có hiện giá máy đọc nên người nạp còn cơ hội nhận ra, và việc này đáng được làm thành một việc riêng.
  file: `src/modules/imports/column-facts.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): «every word of the tables in every way to type it» không quét bảng chữ, bỏ 32 chữ đã biết mà E1 và E2 vẫn xanh**
  Người dùng thấy gì: Hiện người dùng không gặp gì. Nếu sau này một chữ quen bị rơi khỏi danh sách máy biết, một số giá đang đọc được sẽ bị hỏi lại mà bộ kiểm không báo.
  Căn cứ: Hậu quả nếu xảy ra là hỏi thừa chứ không ghi sai lặng theo mô tả của phát hiện, người nạp trả lời được ngay, và bổ sung bài kiểm sau này rẻ.
  file: `tests/gia-so-tran-dung-don-vi-soat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ quét một phần): E2 nói «every import test that stood on the base commit» nhưng bộ lọc bỏ toàn bộ bài nạp tệp ở tests/db, tests/e2e-db và nhóm ghep-cot-***
  Người dùng thấy gì: Người dùng chưa gặp gì. Một phần bài kiểm nạp tệp cũ, loại chạy với cơ sở dữ liệu và trình duyệt, không được phép đo này xác nhận là còn nguyên và còn đạt.
  Căn cứ: Hiện không bài cũ nào trong nhóm đó bị sửa, nên rủi ro là chưa được xác nhận chứ không phải lỗi đã thấy; người duyệt nên biết lời tuyên của phép đo rộng hơn việc nó làm.
  file: `_acceptance/gia-so-tran-dung-don-vi/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
