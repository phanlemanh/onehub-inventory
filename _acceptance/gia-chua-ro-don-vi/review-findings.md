# Review findings: gia-chua-ro-don-vi (round 1)

## Trong hợp đồng

- **Người nạp bỏ trống Đơn vị giá mà cột viết `8,000` vẫn bị ghi 8 tỷ khi máy đang nhớ Triệu, Tỷ hoặc Triệu/m² (trái câu cuối AC-6)** — `src/modules/imports/file-context.ts:736` · medium · AC: AC-6
  Câu cuối AC-6 (chủ kho duyệt 27/12): máy đang nhớ một đơn vị mà người nạp bỏ trống nó cho tệp này thì AC-5 và AC-6 coi như chưa nhớ đơn vị nào. Khi dòng Đơn vị giá có nguồn là chính cột (source `values`, kèm `priceBefore`), `answeredLine` không bỏ đơn vị nhớ. Nó trả về `onlyBefore(kept, "person")` với mọi đơn vị khác Đồng. `matchedWhole` đưa `priceBefore` vào `priceRemembered`, nên trong `priceFacts` `leavesSmallOpen(remembered)` là false và `countsInBillions` lại coi một nhóm ba số sau dấu phẩy là tỷ.  Đã chạy lại bằng aboutOf → answered → settledOf → markTable, tiêu đề «Giá», ô `8,000 ; 9,000 ; 12,000`, trả lời `{priceUnit: null}`: - Nhớ Million, Billion hoặc MillionPerSqm: ghi 8.000.000.000 ; 9.000.000.000 ; 12.000.000.000, không ô nào hỏi. - Không nhớ gì hoặc nhớ Dong: cả ba ô `price-unread`. - Cùng đơn vị nhớ và cùng thao tác bỏ trống, nhưng cột viết `4650 ; 4700 ; 4800 ; 4.650.000` (dòng có source `work-area`): cả bốn ô được hỏi, đúng hợp đồng.  Vậy cùng một thao tác cho hai kết quả tuỳ cách viết. Ở nhánh viết phẩy, tệp thuê theo nghìn đồng bị ghi cao gấp 1.000 lần dù người nạp đã gỡ đơn vị.  Lưu ý khi phân xử: đây là lựa chọn có chủ ý trong mã (chú thích dòng 735) và được ghim ở E3c cùng ca «the unit of the file taken back leaves the earlier one known». Ca ấy chỉ thử cột đủ đồng, không thử cột toàn nhóm phẩy. Trước hàng này kết quả cũng là 8 tỷ, nên đây là chỗ hợp đồng chưa được đáp ứng, không phải hồi quy.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **`paths` trong evals.yaml bỏ sót chính các tệp bài đo và mã màn mà eval chấm**
  Người dùng thấy gì: Người dùng chưa thấy gì khác. Nhưng sau khi ký, nếu ai sửa phần đọc giá hay câu hỏi khi nạp tệp thì một số phép đo có thể vẫn giữ kết quả đạt cũ, và lỗi mới dễ lọt tới người dùng hơn.
  Căn cứ: Không mất hay lộ dữ liệu lúc này; bài kiểm chung vẫn chạy một phần, và bổ sung sau thì rẻ.
  file: `_acceptance/gia-chua-ro-don-vi/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Dòng «Hiểu là: …» của hồ sơ căn không gắn với ô giá, khác các ô giá cùng loại**
  Người dùng thấy gì: Người dùng trình đọc màn hình ở hồ sơ căn không được nghe máy hiểu giá là bao nhiêu, hay câu «Chưa hiểu», khi đang gõ giá.
  Căn cứ: Chỉ ảnh hưởng người dùng trình đọc màn hình; giá lệch xa vẫn được hỏi trước khi lưu, không mất dữ liệu, và sửa sau rẻ.
  file: `src/modules/listings/ui/listing-record-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **Câu riêng của một giá vẫn hiện lý do đang hỏi dù đã trả lời, khi dòng đầu tiên mang chữ ấy là căn đã có trên Bảng hàng hoặc dòng bị bỏ qua**
  Người dùng thấy gì: Sau khi bấm nút chung, khung riêng của một giá có thể vẫn ghi là chưa đọc được dù máy sẽ ghi đúng giá ấy. Người nạp có thể tưởng câu trả lời chưa có tác dụng.
  Căn cứ: Giá ghi ra đúng, không mất dữ liệu; chỉ gặp khi dòng đầu mang giá ấy đã có sẵn hoặc bị bỏ qua, và sửa sau rẻ.
  file: `src/modules/imports/ui/value-questions.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 — Tuyên quét LỚP nhưng chỉ đếm điểm: bài quét chỗ gọi readPrice gộp theo «tệp · tên biến», nên một ô giá mới trong tệp đã kê vẫn xanh**
  Người dùng thấy gì: Hôm nay người dùng không gặp gì. Sau này nếu có thêm một ô nhập giá ở màn đã có, bài kiểm tự động có thể không nhắc rằng ô mới chưa được đo.
  Căn cứ: Chưa có hậu quả cho người dùng và không đụng dữ liệu; rủi ro chỉ nảy ra khi thêm ô giá mới.
  file: `tests/gia-chua-ro-don-vi-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — Assertion âm-tính-một-mình: hàng PriceLowered của «a call that says %s is not sent while the net is not understood» xanh cả khi gỡ luật nó đo**
  Người dùng thấy gì: Người dùng chưa gặp lỗi nào. Riêng trường hợp chủ hạ giá, bài kiểm tự động không chứng minh được cuộc gọi bị chặn vì ô «thực nhận» chưa đọc được.
  Căn cứ: Luật chặn vẫn được bốn kết quả cuộc gọi khác đo; đây là chỗ yếu của phép đo, không mất dữ liệu, và siết sau thì rẻ.
  file: `tests/gia-chua-ro-don-vi-man.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 — Ma trận «từng ô» thiếu phần tử: ô bản nháp thêm căn chỉ đo hàm checkDraft, vế «chữ đã gõ còn nguyên» và «câu hiện» bị bỏ qua**
  Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Ở bản nháp thêm căn, nếu sau này màn làm mất chữ đã gõ hay không hiện câu «Chưa hiểu» thì bài kiểm tự động không phát hiện.
  Căn cứ: Giá không đọc được vẫn không được lưu theo phép đo hiện có; chỉ thiếu phần đo trên màn, thêm sau được.
  file: `tests/gia-chua-ro-don-vi-man.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 1 — Đo CHỈ DẪN thay vì ĐẦU RA: «tệp sau vẫn hỏi» chỉ được đo bằng cờ remember trong lựa chọn của tệp hiện tại**
  Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Việc «lần nạp sau máy vẫn hỏi lại» mới được kiểm gián tiếp, chưa được thử bằng cách nạp thật một tệp thứ hai.
  Căn cứ: Không có lỗi đã thấy và không mất dữ liệu; bổ sung một ca nạp hai tệp sau này là đủ.
  file: `tests/gia-chua-ro-don-vi-man.test.tsx`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
