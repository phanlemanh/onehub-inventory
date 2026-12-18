# Review findings: nap-tep-ai-gioi-han-goi

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Assertion âm-tính-một-mình (hình 4): ca 'treo quá giờ' của phần (d) E1 không thể đỏ khi bật lại việc tự gửi lại**
  Người dùng thấy gì: Bài kiểm cho trường hợp AI trả lời quá chậm sẽ không báo đỏ nếu sau này ai đó bật lại việc tự gửi lại. Hiện tại sàn vẫn chỉ bị tính một lượt cho mỗi lần hỏi, nhưng lưới an toàn cho riêng trường hợp này mỏng hơn tài liệu nói.
  Căn cứ: Hậu quả với người dùng hiện chưa có, chỉ là bài kiểm yếu ở một trường hợp hiếm; trường hợp lỗi và từ chối vẫn có bài kiểm chặt, nên ghi lại là đủ.
  file: `tests/nap-tep-ai-de-xuat.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Fixture viết tay đúng khuôn bên ghi (hình 2): ca cách ly luot-goi-ai-theo-san chép tay câu lấy lượt mà vẫn tự gọi là 'the product's own statement'**
  Người dùng thấy gì: Bài kiểm cách ly số lượt giữa các sàn dùng một bản chép tay của câu lệnh đếm lượt. Nếu câu lệnh thật đổi sau này, bài kiểm có thể vẫn xanh trong khi sàn gặp lỗi thật.
  Căn cứ: Hôm nay câu chép và câu thật còn khớp về ý nên người dùng chưa bị ảnh hưởng; rủi ro chỉ xuất hiện khi ai đó sửa câu đếm lượt, và khi đó có thể bổ sung bài kiểm sau với chi phí thấp.
  file: `db/tests/cach-ly.sql`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): E4 kiểm 'không có alert có chữ' mà không có đối chứng dương cho bộ chọn ấy**
  Người dùng thấy gì: Khi sàn hết lượt AI, bài kiểm tự động kiểm thêm rằng màn không hiện thông báo lỗi dạng cảnh báo, nhưng kiểm này có thể luôn xanh dù màn báo lỗi theo kiểu khác. Dải lỗi thường vẫn được bài kiểm khác bắt.
  Căn cứ: Hậu quả với người dùng nhẹ vì dải lỗi chính đã có đối chứng và được kiểm riêng; sửa chỉ làm bài kiểm chặt hơn một lớp phụ, không đáng mở thêm việc.
  file: `tests/e2e-db/nap-tep-ai-gioi-han.spec.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
