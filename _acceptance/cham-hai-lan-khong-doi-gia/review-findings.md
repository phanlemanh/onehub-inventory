# Review findings: cham-hai-lan-khong-doi-gia — round 2

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Lớp chặn 0,6 giây mới ở hộp «Đã bán» trái với OOS-5 của hợp đồng và mục 4 của design.md, hai chỗ ấy chưa được sửa theo**
  Người dùng thấy gì: Ở hộp «Đã bán», nút «Đổi trạng thái» không nhận lần bấm trong khoảnh khắc đầu (0,6 giây) khi chưa sửa gì. Bản hợp đồng đã duyệt lại ghi là không dùng hẹn giờ, nên người ký cần biết điều này đã đổi.
  Căn cứ: Người dùng chỉ cần bấm lại là được, không mất hay lộ dữ liệu; điều cần làm là người ký biết và chấp nhận chỗ lệch với phạm vi đã duyệt.
  file: `src/modules/listings/ui/listing-cell-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **Nút xác nhận giá chuyển sang mép trái ở chân bảng, lệch luật thiết kế commit-place-by-container mà sổ thiết kế không ghi ngoại lệ**
  Người dùng thấy gì: Người dùng không gặp gì khác: nút xác nhận giá ở bên trái là đúng ý đã duyệt. Rủi ro là sau này ai đó theo luật thiết kế chung đưa nút về bên phải và lỗi bấm hai lần quay lại.
  Căn cứ: Hôm nay không ảnh hưởng người dùng và không đụng dữ liệu; ghi thêm ngoại lệ sau này rất rẻ.
  file: `src/modules/listings/ui/record-parts/call-result.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 - tuyên quét LỚP nhưng chỉ có điểm-case: «mọi kết quả gọi khác Hạ giá có ghi» chỉ đo chế độ của Hôm nay, bỏ hẳn các kết quả của hồ sơ căn**
  Người dùng thấy gì: Chưa có bài kiểm cho các kết quả cuộc gọi ghi từ hồ sơ căn (trừ hạ giá). Nếu một kết quả trong đó bị đòi bấm «Lưu» hai lần hay bị hỏi lại thì sẽ không ai được báo trước.
  Căn cứ: Chưa thấy người dùng gặp lỗi nào và không có nguy cơ lộ dữ liệu; đây là khoảng trống kiểm tra, người ký nên biết lời «mọi kết quả» rộng hơn phần đã đo.
  file: `tests/cham-hai-lan-khong-doi-gia.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 - assertion âm-tính-một-mình: ca «no answer of the call panel writes nothing and asks nothing» không chứng minh phím K đã được nhận**
  Người dùng thấy gì: Bài kiểm cho kết quả «không nghe máy» vẫn báo đạt kể cả khi phím tắt ấy không còn tác dụng, nên một hỏng hóc như vậy có thể lọt tới người dùng.
  Căn cứ: Hậu quả nhẹ, người dùng vẫn bấm được bằng nút, không mất dữ liệu, và bổ sung sau rất rẻ.
  file: `tests/cham-hai-lan-khong-doi-gia.test.tsx`
  severity: low
  Đề xuất: known-limits

- **gridKeys chép lại cách trả tiêu điểm về lưới đã có ở data-region.tsx, và module listings dựa vào DOM bên trong của component dùng chung (r1 · tệp đã đổi)**
  Người dùng thấy gì: Hôm nay người dùng không thấy gì khác. Nếu sau này khung lưới được sửa, bàn phím có thể không còn quay về đúng ô sau khi đóng hộp «Đã bán» hay «Ngừng hẳn».
  Căn cứ: Chưa gây hại cho người dùng, không mất hay lộ dữ liệu, và gom lại về một chỗ sau này tốn ít công.
  file: `src/modules/listings/ui/listing-cell-edit.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 - tuyên quét LỚP nhưng chỉ có điểm-case: «kết quả cuộc gọi không phải Hạ giá» thiếu nhánh sold-here (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng hôm nay không gặp gì. Nếu sau này kết quả gọi «đã bán tại sàn» bỗng đòi bấm «Lưu» hai lần hay hỏi lại giá, bài kiểm tự động sẽ không báo.
  Căn cứ: Đây là lỗ hổng của bài kiểm chứ chưa phải lỗi sản phẩm, không mất hay lộ dữ liệu, và bổ sung sau rất rẻ.
  file: `tests/cham-hai-lan-khong-doi-gia.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 - assertion âm-tính-một-mình: «the keyboard goes between two taps» của bảng gọi không chứng minh lần chạm đầu đã mở câu hỏi (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng hôm nay không gặp gì được chỉ ra. Riêng tình huống bàn phím đóng lại giữa hai lần chạm ở bảng ghi cuộc gọi chưa được bài kiểm chứng minh chắc chắn.
  Căn cứ: Đây là điểm yếu của bài kiểm chứ chưa phải lỗi sản phẩm, và siết lại sau tốn ít công.
  file: `tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 - assertion âm-tính-một-mình: «sold · tapped twice» chỉ kiểm không đổi gì, không đối chứng dương và không phép phá nào nhắm tới (r1 · tệp đã đổi)**
  Người dùng thấy gì: Người dùng hôm nay không gặp gì được chỉ ra. Bài kiểm chạm hai lần vào «Đã bán» có thể vẫn báo đạt dù lần chạm không hề tới nút.
  Căn cứ: Đây là điểm yếu của bài kiểm chứ chưa phải lỗi sản phẩm, và thêm đối chứng sau này rất rẻ.
  file: `tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
