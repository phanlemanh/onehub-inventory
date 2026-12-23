# Review findings: nap-tep-loi-excel-moi (round 2)

## Trong hợp đồng

Không có mục mới ở vòng này.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Số ô giữ chữ gốc ở Xem trước lệch với số ô ghi thật khi dòng ghép mã có lỗi ở Toà/Tầng mà ô Căn trống (r1)**
  Người dùng thấy gì: Khi Toà hoặc Tầng là ô lỗi mà ô Căn để trống, màn Xem trước báo số ô giữ chữ gốc nhiều hơn một ô cho mỗi dòng như vậy so với bản ghi sau khi Áp.
  Căn cứ: Chỉ sai con số hiển thị ở một trường hợp hẹp, không mất hay lộ dữ liệu, và sửa sau không phải đổi dữ liệu đã nạp.
  file: `src/modules/imports/compose.ts`
  severity: low
  Đề xuất: known-limits

- **Số ô giữ chữ gốc ở Xem trước lệch với bản ghi khi Toà hoặc Tầng lỗi mà ô Căn trống (r1)**
  Người dùng thấy gì: Màn Xem trước có thể báo số ô giữ chữ gốc dư so với bản ghi lần nạp khi Toà hoặc Tầng bị lỗi mà ô Căn để trống.
  Căn cứ: Hậu quả nhẹ vì chỉ lệch con số ở trường hợp hẹp, không mất hay lộ dữ liệu, và sửa sau không tốn thêm.
  file: `src/modules/imports/compose.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 — assertion âm tính một mình: «mẫu gửi AI không chứa chữ lỗi» chạy trên mảng rỗng, không bao giờ đỏ được (r1 · tệp đã đổi)**
  Người dùng thấy gì: Chưa có phép thử thật nào chứng minh chữ lỗi không bị gửi kèm cho trợ lý AI khi đoán cột; nếu sau này hỏng ở chỗ đó, bộ kiểm sẽ không báo.
  Căn cứ: Người dùng hiện chưa gặp hậu quả nào được chỉ ra và thứ có thể gửi đi chỉ là chữ lỗi đã che, nhưng phép đo đang báo đạt cho một điều chưa đo nên người ký cần biết.
  file: `tests/nhap-tep-loi-excel-moi.test.ts`
  severity: high
  Đề xuất: known-limits

- **Hình dạng 2 — fixture viết tay đúng khuôn bên đọc: mọi tệp «theo cách Excel 365 lưu» do bài tự dựng, không tệp nào đi ra từ Excel (r1 · tệp đã đổi)**
  Người dùng thấy gì: Tính năng đọc đúng tên lỗi trong tệp Excel 365 chưa được thử với tệp do chính Excel lưu; nếu Excel ghi khác đặc tả, người dùng vẫn thấy lỗi chung #VALUE!.
  Căn cứ: Hợp đồng đã ghi nhận giới hạn này, trường hợp xấu nhất theo mô tả là vẫn như hôm nay, và thử lại rẻ khi có tệp thật.
  file: `tests/nhap-tep-loi-excel-moi.test.ts`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
