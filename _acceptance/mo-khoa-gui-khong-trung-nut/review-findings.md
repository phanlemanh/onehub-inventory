# Review findings: mo-khoa-gui-khong-trung-nut (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Kỳ vọng của E9 trong evals.yaml không khớp phép đo sau commit ghép: khai «may-chu: 1 breaks», còn pha.mjs có hai bản phá**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì khác. Người duyệt hồ sơ sẽ thấy phần mô tả của phép kiểm lộ số điện thoại ghi ít trường hợp hơn thực tế đang kiểm, nên một lần chạy đạt trông như bị lệch.
  Căn cứ: Không ảnh hưởng người dùng và không lộ dữ liệu, chỉ là lời mô tả trong hồ sơ chưa theo kịp phép kiểm; sửa sau rẻ, nhưng người ký cần biết khi đối chiếu.
  file: `_acceptance/mo-khoa-gui-khong-trung-nut/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **`expected` của E9 còn ghi «may-chu: 1 breaks» trong khi rang/pha.mjs nay có 2 bản phá, nên lượt chạy đúng không khớp kết quả mong đợi**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Người duyệt hồ sơ sẽ thấy một lần chạy đạt không khớp với kết quả đã khai trước.
  Căn cứ: Hậu quả chỉ ở việc đọc hồ sơ, không mất hay lộ dữ liệu, và chỉnh lời mô tả sau này tốn ít công.
  file: `_acceptance/mo-khoa-gui-khong-trung-nut/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp, chỉ có điểm-case): AC-3 hứa chỗ của nút xác nhận so với «Đóng» không giới hạn bề rộng, phép đo chỉ có bốn khổ điện thoại, chữ thường**
  Người dùng thấy gì: Trên màn rộng hoặc khi phóng to chữ, chưa có phép kiểm tự động nào xác nhận nút «Đúng là họ nhắn» không hiện ra đúng chỗ nút «Đóng» vừa đứng. Nếu sau này bố cục đổi làm hai nút trùng chỗ ở đó, người dùng có thể bấm nhầm xác nhận mà không ai được báo trước.
  Căn cứ: Chưa thấy lỗi nào xảy ra, nhưng một lần xác nhận nhầm thì không gỡ được; nên ghi rõ phạm vi đã đo để người ký biết phần nào chưa được kiểm.
  file: `tests/e2e/mo-khoa-cho-bam.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (không ghim thông điệp): ca «break» của khung tin ghim chuỗi chung của cả hai assertion**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu sau này phần kiểm đọc trọn khung tin bị hỏng, bài tự thử có thể vẫn báo đạt và một số điện thoại đầy đủ ở tin cũ có thể lọt qua mà không ai biết.
  Căn cứ: Hiện không có số nào bị lộ, rủi ro chỉ là phép kiểm riêng tư yếu đi mà không báo; sửa sau rẻ.
  file: `tests/e2e/hop-thu.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (số khai không bằng số phần tử): `expected` của E9 khai một bản phá và bốn số, phép đo có hai bản phá và năm số**
  Người dùng thấy gì: Người dùng sản phẩm không bị ảnh hưởng. Hồ sơ khai ít trường hợp hơn phép kiểm đang chạy, nên nếu sau này một trường hợp bị bỏ đi, hồ sơ vẫn trông như khớp.
  Căn cứ: Không lộ dữ liệu và không đổi sản phẩm; chỉ là hồ sơ ghi chưa đúng, chỉnh sau tốn ít công.
  file: `_acceptance/mo-khoa-gui-khong-trung-nut/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): phép «still holds … in a message» đọc `parts` mà không có đối chứng dương**
  Người dùng thấy gì: Người dùng chưa gặp gì. Nếu sau này phép kiểm không còn đọc được khung tin, nó vẫn báo đạt dù nội dung đáng lẽ phải ẩn còn hiện trong tin nhắn.
  Căn cứ: Mức nhẹ: chưa có dữ liệu nào bị lộ, chỉ thiếu một phép đối chứng trong bài kiểm, bổ sung sau rẻ.
  file: `tests/e2e/hop-thu.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 3/6 lỗi rơi vào file không bộ đo nào phủ (_acceptance/mo-khoa-gui-khong-trung-nut/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
