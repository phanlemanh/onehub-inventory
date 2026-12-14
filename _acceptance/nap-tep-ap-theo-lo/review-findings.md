# Review findings: nap-tep-ap-theo-lo

## Trong hợp đồng

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Shape 4 (a check that only says something is absent): the per-batch pending-read count has only an upper bound, so 0 passes, and the AC-2 timing check rests on that same count**
  Người dùng thấy gì: Phép kiểm có thể vẫn xanh nếu sau này việc tra căn chờ đổi cách viết và không còn được đếm. Người dùng không thấy gì ngay, nhưng một lần chậm trở lại có thể lọt qua mà không báo.
  Căn cứ: Hậu quả nhẹ: không mất hay lộ dữ liệu, kết quả nạp vẫn đúng, và bài nạp tệp thật cùng phép so tệp mẫu vẫn bắt được lỗi chậm hoặc sai kết quả; ghi lại làm hạn chế đã biết là rẻ.
  file: `tests/db/nap-tep-ap-theo-lo.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 (checks that something is there, when the promise is about which value goes where): AC-1 counts the new-field keys per listing but never checks that each listing got its own row's values**
  Người dùng thấy gì: Phép kiểm riêng của lần nạp 1.000 dòng chỉ đếm đủ hai trường chứ không soi từng giá trị đúng dòng. Nếu giá trị bị ghi lệch dòng, phép so tệp mẫu vẫn báo đỏ.
  Căn cứ: Nguy cơ thấp vì một phép kiểm khác đã so từng giá trị theo từng tin rao; thêm phép so thứ hai tốn công mà gần như không thêm an toàn.
  file: `tests/db/nap-tep-ap-theo-lo.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Shape 5 (claims to cover a whole class but tests only selected cases): the Coverage section says the 225-row file fills every cell of both axes, but its matrix leaves possible cells empty**
  Người dùng thấy gì: Một số tổ hợp mã hiếm, như mã có khoảng trắng ở căn chờ hoặc mã lặp ở căn chờ chưa khớp, chưa có dòng thử riêng. Nạp tệp vẫn cho kết quả đúng ở các dạng đã thử, nhưng chưa chứng minh cho các tổ hợp trống.
  Căn cứ: Hậu quả nhẹ vì bản sửa giữ nguyên hành vi, các dạng mã chính đã được so với kết quả trước khi sửa, và chỉ cần thu hẹp câu mô tả độ phủ thay vì viết thêm nhiều ca.
  file: `_acceptance/nap-tep-ap-theo-lo/contract.md`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
